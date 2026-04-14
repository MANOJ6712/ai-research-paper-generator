-- Create storage bucket for paper images
INSERT INTO storage.buckets (id, name, public)
VALUES ('paper-images', 'paper-images', true);

-- Storage policies
CREATE POLICY "Anyone can view paper images"
ON storage.objects FOR SELECT
USING (bucket_id = 'paper-images');

CREATE POLICY "Authenticated users can upload paper images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'paper-images' AND auth.role() = 'authenticated');

CREATE POLICY "Users can update own paper images"
ON storage.objects FOR UPDATE
USING (bucket_id = 'paper-images' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete own paper images"
ON storage.objects FOR DELETE
USING (bucket_id = 'paper-images' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Create paper_images table
CREATE TABLE public.paper_images (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  paper_id UUID NOT NULL REFERENCES public.papers(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT,
  section TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.paper_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own paper images"
ON public.paper_images FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own paper images"
ON public.paper_images FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own paper images"
ON public.paper_images FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own paper images"
ON public.paper_images FOR DELETE
USING (auth.uid() = user_id);