/** Errors carry a stable code (for logs/clients) and a plain-language message (shown to users, HE-05). */
export class AppError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string
  ) {
    super(message);
  }
}

export const Forbidden = (msg = 'You do not have permission to do this.') => new AppError(403, 'FORBIDDEN', msg);
export const NotFound = (what: string) => new AppError(404, 'NOT_FOUND', `${what} was not found.`);
export const Invalid = (msg: string) => new AppError(400, 'INVALID_INPUT', msg);
export const Conflict = (msg: string) => new AppError(409, 'CONFLICT', msg);
