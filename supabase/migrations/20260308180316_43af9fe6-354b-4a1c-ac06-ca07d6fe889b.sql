-- Create profiles table
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  full_name TEXT,
  gemini_api_key TEXT,
  default_template TEXT DEFAULT 'IEEE',
  default_citation_style TEXT DEFAULT 'IEEE',
  default_font TEXT DEFAULT 'Times New Roman',
  default_font_size INT DEFAULT 12,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create papers table
CREATE TABLE public.papers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT,
  abstract TEXT,
  keywords TEXT[],
  introduction TEXT,
  literature_review TEXT,
  methodology TEXT,
  implementation TEXT,
  results TEXT,
  conclusion TEXT,
  future_work TEXT,
  references_list TEXT,
  source_zip_name TEXT,
  technical_domain TEXT,
  languages_detected TEXT[],
  template_used TEXT,
  citation_style TEXT,
  font_family TEXT,
  font_size INT,
  word_count INT,
  plagiarism_score FLOAT,
  ai_detection_score FLOAT,
  is_favorite BOOLEAN DEFAULT false,
  pdf_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create feedback table
CREATE TABLE public.feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paper_id UUID REFERENCES public.papers(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  quality_rating INT CHECK (quality_rating >= 1 AND quality_rating <= 5),
  strengths TEXT,
  improvements TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create training_patterns table
CREATE TABLE public.training_patterns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  domain TEXT,
  template TEXT,
  writing_pattern TEXT,
  vocabulary_hint TEXT,
  avg_quality_score FLOAT,
  times_used INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.papers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.training_patterns ENABLE ROW LEVEL SECURITY;

-- Profiles RLS
CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Papers RLS
CREATE POLICY "Users can view own papers" ON public.papers FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own papers" ON public.papers FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own papers" ON public.papers FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own papers" ON public.papers FOR DELETE USING (auth.uid() = user_id);

-- Feedback RLS
CREATE POLICY "Users can view own feedback" ON public.feedback FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own feedback" ON public.feedback FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own feedback" ON public.feedback FOR UPDATE USING (auth.uid() = user_id);

-- Training patterns: readable by all authenticated
CREATE POLICY "Authenticated users can view training patterns" ON public.training_patterns FOR SELECT TO authenticated USING (true);

-- Create trigger function for profile auto-creation on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''));
  RETURN NEW;
END;
$$;

-- Create trigger
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();