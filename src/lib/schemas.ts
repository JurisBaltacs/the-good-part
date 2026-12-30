import { z } from 'astro/zod';
import { slugify } from './format.ts';

export const topics = z.array(z.string().trim().max(60).refine(slugify, 'Give the topic a name.')).min(1).max(12);
