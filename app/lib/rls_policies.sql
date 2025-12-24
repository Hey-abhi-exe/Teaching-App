-- Row Level Security (RLS) Policies for Mentora
-- Run this in Supabase SQL Editor
-- This file only contains POLICIES, not table creation

-- ============================================
-- DROP EXISTING POLICIES (if they exist)
-- ============================================

-- Profiles policies
DROP POLICY IF EXISTS "Users can insert own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Public can view profiles" ON public.profiles;

-- Students policies
DROP POLICY IF EXISTS "Users can insert own student record" ON public.students;
DROP POLICY IF EXISTS "Students can view own data" ON public.students;
DROP POLICY IF EXISTS "Students can update own data" ON public.students;

-- Tutors policies
DROP POLICY IF EXISTS "Users can insert own tutor record" ON public.tutors;
DROP POLICY IF EXISTS "Tutors can view own data" ON public.tutors;
DROP POLICY IF EXISTS "Tutors can update own data" ON public.tutors;
DROP POLICY IF EXISTS "Public can view verified tutors" ON public.tutors;

-- Session Requests policies
DROP POLICY IF EXISTS "Students can create requests" ON public.session_requests;
DROP POLICY IF EXISTS "Users can view own session requests" ON public.session_requests;
DROP POLICY IF EXISTS "Students can update own requests" ON public.session_requests;
DROP POLICY IF EXISTS "Tutors can update matched requests" ON public.session_requests;

-- Sessions policies
DROP POLICY IF EXISTS "System can create sessions" ON public.sessions;
DROP POLICY IF EXISTS "Session participants can view" ON public.sessions;
DROP POLICY IF EXISTS "Session participants can update" ON public.sessions;

-- Payments policies
DROP POLICY IF EXISTS "System can create payments" ON public.payments;
DROP POLICY IF EXISTS "Users can view own payments" ON public.payments;

-- Wallets policies
DROP POLICY IF EXISTS "Users can insert own wallet" ON public.wallets;
DROP POLICY IF EXISTS "Users can view own wallet" ON public.wallets;
DROP POLICY IF EXISTS "Users can update own wallet" ON public.wallets;

-- Transactions policies
DROP POLICY IF EXISTS "System can create transactions" ON public.transactions;
DROP POLICY IF EXISTS "Users can view own transactions" ON public.transactions;

-- Ratings policies
DROP POLICY IF EXISTS "Students can create ratings" ON public.ratings;
DROP POLICY IF EXISTS "Users can view ratings" ON public.ratings;

-- Notifications policies
DROP POLICY IF EXISTS "System can create notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can view own notifications" ON public.notifications;
DROP POLICY IF EXISTS "Users can update own notifications" ON public.notifications;

-- ============================================
-- CREATE POLICIES
-- ============================================

-- ============================================
-- PROFILES TABLE POLICIES
-- ============================================

-- Allow users to insert their own profile (IMPORTANT: Fixes login/signup error!)
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT 
  WITH CHECK (auth.uid() = id);

-- Allow users to view their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT 
  USING (auth.uid() = id);

-- Allow users to update their own profile
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE 
  USING (auth.uid() = id);

-- Allow public to view profiles (for tutor search, etc.)
CREATE POLICY "Public can view profiles" ON public.profiles
  FOR SELECT 
  USING (true);

-- ============================================
-- STUDENTS TABLE POLICIES
-- ============================================

-- Allow users to insert their own student record
CREATE POLICY "Users can insert own student record" ON public.students
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Allow students to view their own data
CREATE POLICY "Students can view own data" ON public.students
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Allow students to update their own data
CREATE POLICY "Students can update own data" ON public.students
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- ============================================
-- TUTORS TABLE POLICIES
-- ============================================

-- Allow users to insert their own tutor record
CREATE POLICY "Users can insert own tutor record" ON public.tutors
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Allow tutors to view their own data
CREATE POLICY "Tutors can view own data" ON public.tutors
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Allow tutors to update their own data
CREATE POLICY "Tutors can update own data" ON public.tutors
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Allow public to view verified tutors (for matching)
CREATE POLICY "Public can view verified tutors" ON public.tutors
  FOR SELECT 
  USING (status = 'verified' AND availability_status = true);

-- ============================================
-- SESSION REQUESTS POLICIES
-- ============================================

-- Allow students to create session requests
CREATE POLICY "Students can create requests" ON public.session_requests
  FOR INSERT 
  WITH CHECK (auth.uid() = student_id);

-- Allow users to view their own session requests
CREATE POLICY "Users can view own session requests" ON public.session_requests
  FOR SELECT 
  USING (
    auth.uid() = student_id OR 
    auth.uid() IN (SELECT user_id FROM public.tutors WHERE id = matched_tutor_id)
  );

-- Allow students to update their own requests
CREATE POLICY "Students can update own requests" ON public.session_requests
  FOR UPDATE 
  USING (auth.uid() = student_id);

-- Allow tutors to update matched requests
CREATE POLICY "Tutors can update matched requests" ON public.session_requests
  FOR UPDATE 
  USING (
    auth.uid() IN (SELECT user_id FROM public.tutors WHERE id = matched_tutor_id)
  );

-- ============================================
-- SESSIONS POLICIES
-- ============================================

-- Allow creating sessions (via API or system)
CREATE POLICY "System can create sessions" ON public.sessions
  FOR INSERT 
  WITH CHECK (true);

-- Allow session participants to view
CREATE POLICY "Session participants can view" ON public.sessions
  FOR SELECT 
  USING (auth.uid() = student_id OR auth.uid() = tutor_id);

-- Allow participants to update sessions
CREATE POLICY "Session participants can update" ON public.sessions
  FOR UPDATE 
  USING (auth.uid() = student_id OR auth.uid() = tutor_id);

-- ============================================
-- PAYMENTS POLICIES
-- ============================================

-- Allow system to create payments
CREATE POLICY "System can create payments" ON public.payments
  FOR INSERT 
  WITH CHECK (true);

-- Allow users to view their own payments
CREATE POLICY "Users can view own payments" ON public.payments
  FOR SELECT 
  USING (auth.uid() = student_id OR auth.uid() = tutor_id);

-- ============================================
-- WALLETS POLICIES
-- ============================================

-- Allow users to insert their own wallet
CREATE POLICY "Users can insert own wallet" ON public.wallets
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Allow users to view their own wallet
CREATE POLICY "Users can view own wallet" ON public.wallets
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Allow users to update their own wallet
CREATE POLICY "Users can update own wallet" ON public.wallets
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- ============================================
-- TRANSACTIONS POLICIES
-- ============================================

-- Allow system to create transactions
CREATE POLICY "System can create transactions" ON public.transactions
  FOR INSERT 
  WITH CHECK (true);

-- Allow users to view transactions for their wallet
CREATE POLICY "Users can view own transactions" ON public.transactions
  FOR SELECT 
  USING (
    auth.uid() IN (SELECT user_id FROM public.wallets WHERE id = wallet_id)
  );

-- ============================================
-- RATINGS POLICIES
-- ============================================

-- Allow students to create ratings
CREATE POLICY "Students can create ratings" ON public.ratings
  FOR INSERT 
  WITH CHECK (auth.uid() = student_id);

-- Allow users to view ratings
CREATE POLICY "Users can view ratings" ON public.ratings
  FOR SELECT 
  USING (true);

-- ============================================
-- NOTIFICATIONS POLICIES
-- ============================================

-- Allow system to create notifications
CREATE POLICY "System can create notifications" ON public.notifications
  FOR INSERT 
  WITH CHECK (true);

-- Allow users to view their own notifications
CREATE POLICY "Users can view own notifications" ON public.notifications
  FOR SELECT 
  USING (auth.uid() = user_id);

-- Allow users to update their own notifications
CREATE POLICY "Users can update own notifications" ON public.notifications
  FOR UPDATE 
  USING (auth.uid() = user_id);
