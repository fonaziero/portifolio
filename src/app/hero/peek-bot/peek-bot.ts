import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Como o robô reage ao terminal:
 * idle (pisca de vez em quando), watching (olha para o campo enquanto o visitante digita),
 * thinking (olha para cima enquanto o RAG busca), happy, confused (pergunta fora do assunto) e
 * angry (pergunta ofensiva ou tentativa de burlar as regras).
 */
export type BotMood = 'idle' | 'watching' | 'thinking' | 'happy' | 'confused' | 'angry';

/** Robô espiando por trás do terminal do topo. Só decoração: escondido de leitores de tela. */
@Component({
  selector: 'app-peek-bot',
  templateUrl: './peek-bot.html',
  styleUrl: './peek-bot.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[attr.data-mood]': 'mood()' },
})
export class PeekBot {
  readonly mood = input<BotMood>('idle');
}
