-- Add price and admin_email columns to settings table
ALTER TABLE public.settings 
ADD COLUMN price DECIMAL(10,2) NOT NULL DEFAULT 4.90,
ADD COLUMN admin_email VARCHAR(255),
ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW();

-- Create update trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_settings_updated_at 
    BEFORE UPDATE ON public.settings 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insert default settings if table is empty
INSERT INTO public.settings (price) 
SELECT 4.90 
WHERE NOT EXISTS (SELECT 1 FROM public.settings);