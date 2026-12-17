import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { I18n } from '../shared/i18n';
import { SeasonHat } from '../season/season-hat';
import { prefersReducedMotion } from '../shared/motion';
import { Season } from '../shared/season';

/** Espaço vazio entre duas seções, onde a trilha pode trocar de lado. */
interface Gap {
  top: number;
  bottom: number;
  mid: number;
}

/** Travessia de uma margem para a outra, ligada a uma janela de rolagem. */
interface Crossing {
  mid: number;
  half: number;
  lengthA: number;
  lengthB: number;
  xA: number;
  xB: number;
}

interface Pose {
  x: number;
  y: number;
  length: number;
  tilt: number;
}

/** Elementos, em ordem, entre os quais a trilha passa. */
const SECTIONS = ['#ticker', '#projetos', '#stack', '#experiencia', '#recomendacoes', '#contato'];
/** Abaixo desta largura não há margem lateral suficiente para a trilha. */
const MIN_WIDTH = 1280;
const SAMPLE_STEP = 4;
/** Quanto do caminho restante o robô percorre a cada quadro (suavização). */
const SMOOTHING = 0.1;

@Component({
  selector: 'app-robot-trail',
  imports: [SeasonHat],
  templateUrl: './robot-trail.html',
  styleUrl: './robot-trail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RobotTrail {
  /** Contêiner da página: a trilha é desenhada em coordenadas dele. */
  readonly root = input.required<HTMLElement>();

  protected readonly visible = signal(false);
  protected readonly width = signal(0);
  protected readonly height = signal(0);
  protected readonly path = signal('');
  private readonly t = inject(I18n).t;
  private readonly section = signal(0);
  protected readonly season = inject(Season).current;
  protected readonly message = computed(() => {
    const messages = this.t().robot;
    const season = this.season();
    // Na primeira parada, em data comemorativa, ele cumprimenta de acordo.
    if (season && this.section() === 0) return this.t().seasons[season];
    return messages[this.section()] ?? messages[0];
  });
  protected readonly onRight = signal(false);

  private readonly litPath = viewChild<ElementRef<SVGPathElement>>('lit');
  private readonly bot = viewChild<ElementRef<HTMLDivElement>>('bot');
  private readonly body = viewChild<ElementRef<SVGSVGElement>>('body');
  private readonly eyes = viewChild<ElementRef<SVGGElement>>('eyes');

  private gaps: Gap[] = [];
  private crossings: Crossing[] = [];
  /** Pontos amostrados da trilha: [comprimento, x, y]. */
  private points: [number, number, number][] = [];
  private total = 0;
  private goal = 0;
  private smoothY: number | null = null;
  private frame = 0;
  private resizeObserver?: ResizeObserver;

  constructor() {
    const destroyRef = inject(DestroyRef);
    const onScroll = () => this.follow();
    const onResize = () => this.build();

    afterNextRender(() => {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize);
      this.resizeObserver = new ResizeObserver(onResize);
      this.resizeObserver.observe(this.root());
      this.build();

      // A limpeza só existe no navegador: no servidor (pré-renderização) não há window.
      destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        this.resizeObserver?.disconnect();
        cancelAnimationFrame(this.frame);
      });
    });
  }

  /** Mede a página e desenha a trilha pelas margens e pelos espaços entre seções. */
  private build(): void {
    const root = this.root();
    const W = root.clientWidth;
    const H = root.scrollHeight;
    if (W === this.width() && H === this.height() && this.path()) return;

    const show = W >= MIN_WIDTH;
    const left = Math.max(36, Math.round(((W - 1200) / 2 + 32) / 2));
    const right = W - left;
    const rootTop = root.getBoundingClientRect().top;
    const el = (sel: string) => root.querySelector<HTMLElement>(sel);

    this.gaps = [];
    for (let i = 1; i < SECTIONS.length; i++) {
      const prev = el(SECTIONS[i - 1]);
      const next = el(SECTIONS[i]);
      if (!prev || !next?.firstElementChild) continue;
      const prevContent = prev.tagName === 'SECTION' ? (prev.lastElementChild ?? prev) : prev;
      const g0 = prevContent.getBoundingClientRect().bottom - rootTop;
      const g1 = next.firstElementChild.getBoundingClientRect().top - rootTop;
      this.gaps.push({ top: g0 + 14, bottom: g1 - 14, mid: Math.round((g0 + g1) / 2) });
    }
    if (!this.gaps.length) return;

    let d = `M ${left} ${this.gaps[0].mid}`;
    let side = left;
    this.crossings = [];
    for (let i = 1; i < this.gaps.length; i++) {
      const g = this.gaps[i];
      const prevMid = this.gaps[i - 1].mid;
      const nextMid = i + 1 < this.gaps.length ? this.gaps[i + 1].mid : H - 120;
      const half = Math.max(
        80,
        Math.min(170, (g.mid - prevMid) / 2 - 20, (nextMid - g.mid) / 2 - 20),
      );
      this.crossings.push({ mid: g.mid, half, lengthA: 0, lengthB: 0, xA: 0, xB: 0 });

      const other = side === left ? right : left;
      const r = Math.max(12, Math.min(44, (g.bottom - g.top) / 2));
      const dir = other > side ? 1 : -1;
      d += ` L ${side} ${g.mid - r} Q ${side} ${g.mid} ${side + dir * r} ${g.mid}`;
      d += ` L ${other - dir * r} ${g.mid} Q ${other} ${g.mid} ${other} ${g.mid + r}`;
      side = other;
    }
    d += ` L ${side} ${H - 120}`;

    this.width.set(W);
    this.height.set(H);
    this.path.set(d);
    this.visible.set(show);
    // Espera o Angular desenhar o <path> antes de medir.
    requestAnimationFrame(() => this.sample());
  }

  private sample(): void {
    const p = this.litPath()?.nativeElement;
    if (!p) return;
    this.total = p.getTotalLength();
    this.points = [];
    for (let l = 0; l <= this.total; l += SAMPLE_STEP) {
      const q = p.getPointAtLength(l);
      this.points.push([l, q.x, q.y]);
    }
    p.style.strokeDasharray = `${this.total} ${this.total}`;
    p.style.opacity = '1';
    for (const c of this.crossings) {
      c.lengthA = this.lengthAtY(c.mid - c.half);
      c.lengthB = this.lengthAtY(c.mid + c.half);
      c.xA = this.points[Math.round(c.lengthA / SAMPLE_STEP)][1];
      c.xB = this.points[Math.round(c.lengthB / SAMPLE_STEP)][1];
    }
    this.smoothY = null;
    this.follow();
  }

  private indexAtY(y: number): number {
    let lo = 0;
    let hi = this.points.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (this.points[mid][2] < y) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  private lengthAtY(y: number): number {
    return this.points[this.indexAtY(y)][0];
  }

  /** Posição do robô para uma altura da página. */
  private pose(target: number): Pose {
    const pts = this.points;
    const i = this.indexAtY(target);
    let x = pts[i][1];
    let y = Math.max(pts[0][2], Math.min(pts[pts.length - 1][2], target));
    let length = pts[i][0];
    let tilt = 0;
    for (const c of this.crossings) {
      if (target <= c.mid - c.half || target >= c.mid + c.half) continue;
      // Curva "smootherstep": começa e termina sem trancos.
      const t = (target - (c.mid - c.half)) / (2 * c.half);
      const e = t * t * t * (t * (t * 6 - 15) + 10);
      const de = 30 * t * t * (t - 1) * (t - 1);
      x = c.xA + (c.xB - c.xA) * e;
      y = target;
      length = c.lengthA + (c.lengthB - c.lengthA) * e;
      tilt = Math.max(-18, Math.min(18, (((c.xB - c.xA) * de) / (2 * c.half)) * 3));
    }
    return { x, y, length, tilt };
  }

  /** Calcula o alvo a partir da rolagem e anima o robô até ele. */
  private follow(): void {
    if (!this.points.length) return;
    const root = this.root();
    const rootTop = root.getBoundingClientRect().top;
    const vh = window.innerHeight;
    let goal = vh * 0.5 - rootTop;

    // Na reta final, desce do meio da tela até o fim da trilha.
    const endY = this.points[this.points.length - 1][2];
    const midAtBottom = root.scrollHeight - vh * 0.5;
    if (endY > midAtBottom) {
      const span = Math.max(200, vh * 0.6);
      const t = Math.max(0, Math.min(1, (goal - (midAtBottom - span)) / span));
      goal += (endY - midAtBottom) * t * t * (3 - 2 * t);
    }
    this.goal = goal;

    if (this.smoothY === null || prefersReducedMotion()) {
      this.smoothY = goal;
      this.draw();
      return;
    }
    this.draw();
    if (this.frame) return;
    const step = () => {
      const diff = this.goal - (this.smoothY as number);
      this.smoothY = Math.abs(diff) < 0.3 ? this.goal : (this.smoothY as number) + diff * SMOOTHING;
      this.draw();
      this.frame = this.smoothY === this.goal ? 0 : requestAnimationFrame(step);
    };
    this.frame = requestAnimationFrame(step);
  }

  /** Escreve a posição direto no DOM: roda a cada quadro, sem change detection. */
  private draw(): void {
    const bot = this.bot()?.nativeElement;
    if (!bot || this.smoothY === null) return;
    const rootTop = this.root().getBoundingClientRect().top;
    const p = this.pose(this.smoothY);

    bot.style.transform = `translate3d(${(p.x - 30).toFixed(1)}px, ${(p.y + rootTop - 40).toFixed(1)}px, 0)`;
    this.body()!.nativeElement.style.transform = `rotate(${p.tilt.toFixed(1)}deg)`;
    const look = p.tilt > 2 ? 3 : p.tilt < -2 ? -3 : 0;
    this.eyes()!.nativeElement.style.transform = `translateX(${look}px)`;
    this.litPath()!.nativeElement.style.strokeDashoffset = `${Math.max(0, this.total - p.length)}`;

    let section = 0;
    this.gaps.forEach((g, k) => {
      if (p.y > g.bottom + 30) section = k + 1;
    });
    this.section.set(section);
    this.onRight.set(p.x > this.width() / 2);
  }
}
