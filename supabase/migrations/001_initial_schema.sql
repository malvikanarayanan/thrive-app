-- ============================================
-- THRIVE: Full Database Schema
-- ============================================

-- 1. PROFILES
CREATE TABLE profiles (
  user_id          uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at       timestamptz DEFAULT now(),
  updated_at       timestamptz DEFAULT now(),

  -- Identity
  first_name       text,
  profile_type     text,
  avatar_url       text,

  -- Physical stats
  age              integer,
  gender           text,
  height_cm        numeric,
  weight_kg        numeric,

  -- Goals
  primary_goal     text,
  event_date       date,
  event_description text,
  secondary_goals  text[],

  -- Diet
  diet_type        text,
  food_allergies   text,
  disliked_foods   text,
  cooking_style    text,
  weekly_budget    text,

  -- Fitness
  fitness_level    text,
  equipment        text[],
  workout_days_per_week integer,
  session_length   text,
  workout_time_preference text,
  injuries         text[],
  medical_conditions text,

  -- Lifestyle
  sleep_quality    text,
  stress_level     text,
  daily_water_cups text,
  current_supplements text,

  -- Wellness interests
  wellness_practices text[],

  -- Notification preferences
  notif_workout    boolean DEFAULT true,
  notif_workout_time text,
  notif_hydration  boolean DEFAULT true,
  notif_meditation boolean DEFAULT true,
  notif_weekly_plan boolean DEFAULT true,
  notif_checkin    boolean DEFAULT true,

  -- Calculated targets
  calorie_target   integer,
  protein_target_g integer,
  carb_target_g    integer,
  fat_target_g     integer,
  water_target_oz  integer,
  current_phase    integer DEFAULT 1,
  current_week     integer DEFAULT 1,
  onboarding_complete boolean DEFAULT false
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only access their own data" ON profiles
  FOR ALL USING (auth.uid() = user_id);

-- 2. MEAL_PLANS
CREATE TABLE meal_plans (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid REFERENCES profiles(user_id) ON DELETE CASCADE,
  created_at       timestamptz DEFAULT now(),
  week_start_date  date,
  week_number      integer,
  is_active        boolean DEFAULT true,
  plan_data        jsonb,
  preferences_used jsonb,
  ai_prompt_used   text
);

ALTER TABLE meal_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only access their own data" ON meal_plans
  FOR ALL USING (auth.uid() = user_id);

-- 3. GROCERY_LISTS
CREATE TABLE grocery_lists (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid REFERENCES profiles(user_id) ON DELETE CASCADE,
  created_at       timestamptz DEFAULT now(),
  meal_plan_id     uuid REFERENCES meal_plans(id) ON DELETE SET NULL,
  week_start_date  date,
  is_active        boolean DEFAULT true,
  estimated_total  numeric,
  list_data        jsonb
);

ALTER TABLE grocery_lists ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only access their own data" ON grocery_lists
  FOR ALL USING (auth.uid() = user_id);

-- 4. WORKOUT_PROGRAMS
CREATE TABLE workout_programs (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid REFERENCES profiles(user_id) ON DELETE CASCADE,
  created_at       timestamptz DEFAULT now(),
  is_active        boolean DEFAULT true,
  program_data     jsonb
);

ALTER TABLE workout_programs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only access their own data" ON workout_programs
  FOR ALL USING (auth.uid() = user_id);

-- 5. WORKOUTS
CREATE TABLE workouts (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid REFERENCES profiles(user_id) ON DELETE CASCADE,
  created_at       timestamptz DEFAULT now(),
  program_id       uuid REFERENCES workout_programs(id) ON DELETE SET NULL,
  phase_number     integer,
  week_number      integer,
  day_number       integer,
  workout_type     text,
  estimated_duration_min integer,
  workout_data     jsonb
);

ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only access their own data" ON workouts
  FOR ALL USING (auth.uid() = user_id);

-- 6. WORKOUT_LOGS
CREATE TABLE workout_logs (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid REFERENCES profiles(user_id) ON DELETE CASCADE,
  created_at       timestamptz DEFAULT now(),
  completed_at     timestamptz,
  workout_id       uuid REFERENCES workouts(id) ON DELETE SET NULL,
  phase_number     integer,
  week_number      integer,
  duration_min     integer,
  completed        boolean DEFAULT false,
  skipped          boolean DEFAULT false,
  skip_reason      text,
  notes            text,
  exercises_log    jsonb,
  perceived_effort integer,
  mood_after       integer
);

ALTER TABLE workout_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only access their own data" ON workout_logs
  FOR ALL USING (auth.uid() = user_id);

-- 7. WEEKLY_CHECKINS
CREATE TABLE weekly_checkins (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid REFERENCES profiles(user_id) ON DELETE CASCADE,
  created_at       timestamptz DEFAULT now(),
  week_number      integer,
  week_start_date  date,

  energy_score          integer,
  strength_score        integer,
  back_pain_score       integer,
  brain_fog_score       integer,
  cold_sensitivity_score integer,
  mood_score            integer,
  sleep_score           integer,
  stress_score          integer,
  motivation_score      integer,

  weight_kg        numeric,
  notes            text,
  ai_feedback      text
);

ALTER TABLE weekly_checkins ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only access their own data" ON weekly_checkins
  FOR ALL USING (auth.uid() = user_id);

-- 8. MEDITATION_LOGS
CREATE TABLE meditation_logs (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid REFERENCES profiles(user_id) ON DELETE CASCADE,
  created_at       timestamptz DEFAULT now(),
  completed_at     timestamptz,
  meditation_type  text,
  duration_min     integer,
  mood_before      integer,
  mood_after       integer,
  notes            text
);

ALTER TABLE meditation_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only access their own data" ON meditation_logs
  FOR ALL USING (auth.uid() = user_id);

-- 9. COLD_SHOWER_LOGS
CREATE TABLE cold_shower_logs (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid REFERENCES profiles(user_id) ON DELETE CASCADE,
  created_at       timestamptz DEFAULT now(),
  completed_at     timestamptz,
  week_number      integer,
  duration_sec     integer,
  target_sec       integer,
  completed_target boolean,
  notes            text
);

ALTER TABLE cold_shower_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only access their own data" ON cold_shower_logs
  FOR ALL USING (auth.uid() = user_id);

-- 10. HYDRATION_LOGS
CREATE TABLE hydration_logs (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid REFERENCES profiles(user_id) ON DELETE CASCADE,
  created_at       timestamptz DEFAULT now(),
  log_date         date,
  oz_consumed      integer DEFAULT 0,
  target_oz        integer,
  creatine_taken   boolean DEFAULT false,
  hit_target       boolean
);

ALTER TABLE hydration_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only access their own data" ON hydration_logs
  FOR ALL USING (auth.uid() = user_id);

-- 11. MEAL_LOGS
CREATE TABLE meal_logs (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid REFERENCES profiles(user_id) ON DELETE CASCADE,
  created_at       timestamptz DEFAULT now(),
  log_date         date,
  meal_type        text,
  meal_name        text,
  calories         integer,
  protein_g        numeric,
  carbs_g          numeric,
  fat_g            numeric,
  followed_plan    boolean,
  notes            text
);

ALTER TABLE meal_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only access their own data" ON meal_logs
  FOR ALL USING (auth.uid() = user_id);

-- 12. AI_CHAT_HISTORY
CREATE TABLE ai_chat_history (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          uuid REFERENCES profiles(user_id) ON DELETE CASCADE,
  created_at       timestamptz DEFAULT now(),
  module           text,
  session_id       uuid,
  role             text,
  content          text,
  tokens_used      integer
);

ALTER TABLE ai_chat_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can only access their own data" ON ai_chat_history
  FOR ALL USING (auth.uid() = user_id);

-- ============================================
-- INDEXES
-- ============================================

CREATE INDEX idx_meal_plans_user_active ON meal_plans(user_id, is_active, week_start_date);
CREATE INDEX idx_grocery_lists_user_active ON grocery_lists(user_id, is_active);
CREATE INDEX idx_workout_logs_user_date ON workout_logs(user_id, completed_at);
CREATE INDEX idx_checkins_user_week ON weekly_checkins(user_id, week_number);
CREATE INDEX idx_hydration_user_date ON hydration_logs(user_id, log_date);
CREATE INDEX idx_chat_user_module ON ai_chat_history(user_id, module, created_at);

-- ============================================
-- HELPER FUNCTIONS & TRIGGERS
-- ============================================

-- Auto-update updated_at on profiles
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
BEFORE UPDATE ON profiles
FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Auto-create profile row after auth signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (user_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user();
