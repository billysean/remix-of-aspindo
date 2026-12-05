ALTER TABLE public.granular_asphalt_products
  ADD COLUMN IF NOT EXISTS product_id uuid REFERENCES public.products(id) ON DELETE CASCADE;

UPDATE public.granular_asphalt_products g
SET product_id = p.id
FROM public.products p
WHERE g.product_id IS NULL AND p.slug = 'asphalt';

CREATE INDEX IF NOT EXISTS granular_asphalt_products_product_id_idx
  ON public.granular_asphalt_products (product_id);