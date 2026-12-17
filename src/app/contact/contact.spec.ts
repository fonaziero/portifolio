import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../app.routes';
import { Contact } from './contact';

describe('Contact', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('lang', 'pt');
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });
  afterEach(() => vi.restoreAllMocks());

  async function render() {
    await RouterTestingHarness.create('/');
    const fixture = TestBed.createComponent(Contact);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const fill = (id: string, value: string) => {
      el.querySelector<HTMLInputElement>(`#${id}`)!.value = value;
    };
    fill('contact-name', 'Ana');
    fill('contact-email', 'ana@example.com');
    fill('contact-message', 'Olá!');
    const submit = async () => {
      el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
      await vi.waitFor(() => expect(el.textContent).not.toContain('Enviando'));
      await fixture.whenStable();
    };
    return { el, fixture, submit };
  }

  function mockFetch(ok: boolean) {
    // Um Response novo a cada chamada: o corpo só pode ser lido uma vez.
    return vi
      .spyOn(globalThis, 'fetch')
      .mockImplementation(
        async () => new Response(JSON.stringify({ success: ok }), { status: ok ? 200 : 400 }),
      );
  }

  it('envia nome, e-mail e mensagem para o Web3Forms e confirma', async () => {
    const fetch = mockFetch(true);
    const { el, submit } = await render();

    await submit();

    expect(fetch).toHaveBeenCalledOnce();
    const body = JSON.parse(fetch.mock.calls[0][1]!.body as string);
    expect(body).toMatchObject({ name: 'Ana', email: 'ana@example.com', message: 'Olá!' });
    expect(body.access_key).toBeTruthy();
    // O formulário some e dá lugar à confirmação, com o primeiro nome de quem escreveu.
    expect(el.querySelector('form')).toBeNull();
    expect(el.querySelector('#contact-done')!.textContent).toContain('Mensagem enviada');
    expect(el.querySelector('.done [role="status"]')!.textContent).toContain('Obrigado, Ana!');
  });

  it('permite escrever outra mensagem depois de enviar', async () => {
    mockFetch(true);
    const { el, fixture, submit } = await render();
    await submit();

    const again = el.querySelector<HTMLButtonElement>('.done button')!;
    expect(again.textContent).toContain('Enviar outra mensagem');
    again.click();
    await fixture.whenStable();

    expect(el.querySelector('.done')).toBeNull();
    expect(el.querySelector<HTMLInputElement>('#contact-name')!.value).toBe('');
  });

  it('avisa quando o envio falha e mantém o texto digitado', async () => {
    mockFetch(false);
    const { el, submit } = await render();

    await submit();

    expect(el.querySelector('[role="status"]')!.textContent).toContain('Não foi possível enviar');
    expect(el.querySelector<HTMLTextAreaElement>('#contact-message')!.value).toBe('Olá!');
  });

  it('ignora envios de robôs (campo invisível marcado)', async () => {
    const fetch = mockFetch(true);
    const { el, submit } = await render();
    el.querySelector<HTMLInputElement>('input[name="botcheck"]')!.checked = true;

    await submit();

    expect(fetch).not.toHaveBeenCalled();
  });

  it('limita a 2 mensagens por navegador a cada 24h', async () => {
    const fetch = mockFetch(true);
    const first = await render();
    await first.submit();
    expect(first.el.querySelector('.done button')).not.toBeNull();

    const reload = async () => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
      return render();
    };
    const second = await reload();
    await second.submit();
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(second.el.querySelector('.done [role="status"]')!.textContent).toContain(
      'Você já me mandou',
    );
    // Sem botão de "enviar outra".
    expect(second.el.querySelector('.done button')).toBeNull();

    // Voltando à página, o formulário nem aparece.
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    await RouterTestingHarness.create('/');
    const third = TestBed.createComponent(Contact);
    third.detectChanges();
    const el = third.nativeElement as HTMLElement;
    expect(el.querySelector('form')).toBeNull();
    expect(el.textContent).toContain('Você já me mandou');
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('libera de novo depois de 24h', async () => {
    const old = Date.now() - 25 * 60 * 60 * 1000;
    localStorage.setItem('contact-sent-at', JSON.stringify([old, old]));
    const fetch = mockFetch(true);
    const { el, submit } = await render();

    expect(el.querySelector('form')).not.toBeNull();
    await submit();
    expect(fetch).toHaveBeenCalledOnce();
  });

  it('não mostra o e-mail do Victor na página', async () => {
    const { el } = await render();
    expect(el.innerHTML).not.toMatch(/mailto:|@yahoo/);
  });
});
