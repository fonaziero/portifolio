/** Substituto de 'cloudflare:workers' nos testes, que rodam no Node e não no runtime da Cloudflare. */
export class DurableObject {
  constructor(
    protected ctx: unknown,
    protected env: unknown,
  ) {}
}
