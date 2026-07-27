-- 1. Insert mock doctors into the doctors table
INSERT INTO doctors (name, specialization, experience, rating, availability, avatar_initials)
VALUES 
  ('Dr. Arya Sharma', 'Ayurvedic General Medicine', '15 Years', 4.9, 'Mon-Sat', 'AS'),
  ('Dr. Rajesh Patel', 'Panchakarma Specialist', '12 Years', 4.8, 'Tue-Sun', 'RP'),
  ('Dr. Niti Gupta', 'Diet & Nutrition', '8 Years', 4.9, 'Mon-Fri', 'NG'),
  ('Dr. Vikram Singh', 'Yoga & Lifestyle', '20 Years', 5.0, 'Mon-Sat', 'VS');

-- 2. Ensure RLS allows users to see these doctors (just in case the policy is missing)
-- This policy is already in schema.sql, but we can re-run it safely to be sure.
DROP POLICY IF EXISTS "Anyone can view doctors" ON doctors;
CREATE POLICY "Anyone can view doctors" ON doctors FOR SELECT TO authenticated USING ( true );
