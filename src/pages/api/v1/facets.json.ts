import type { APIRoute } from 'astro';
import data from '../../../lib/data';
import { json } from './_shared';

// Vocabulaires utilisés dans les fiches (types, portées, thématiques, causes, métiers, formats, façons de participer…).
export const GET: APIRoute = () => json(data.legende);
