import { HttpErrorResponse } from '@angular/common/http';

export function extractApiError(
  err: unknown,
  fallback = 'Ha ocurrido un error inesperado. Intenta nuevamente.',
): string {
  if (!(err instanceof HttpErrorResponse)) {
    return fallback;
  }

  if (err.status === 0) {
    return 'No se pudo conectar con el servidor. Verifica tu conexión o que el backend esté activo.';
  }

  const body = err.error;

  if (body?.detail) {
    return body.detail as string;
  }

  if (body?.errors) {
    const messages = Object.values(body.errors).flat() as string[];
    if (messages.length) return messages[0];
  }

  if (body?.title && err.status !== 500) {
    return body.title as string;
  }

  const STATUS_MESSAGES: Record<number, string> = {
    400: 'La solicitud contiene datos inválidos.',
    401: 'No tienes autorización para realizar esta acción.',
    403: 'No tienes permisos para realizar esta acción.',
    404: 'El recurso solicitado no fue encontrado.',
    409: 'Ya existe un registro con esos datos.',
    422: 'Los datos enviados no son válidos.',
    429: 'Demasiadas solicitudes. Espera un momento e intenta nuevamente.',
    500: 'Error interno del servidor. Intenta nuevamente más tarde.',
    503: 'El servicio no está disponible. Intenta más tarde.',
  };

  return STATUS_MESSAGES[err.status] ?? fallback;
}
