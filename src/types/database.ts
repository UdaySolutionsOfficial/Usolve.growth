export type AccountStatus = 'active' | 'suspended' | 'deactivated' | 'pending_verification';
export type PreferredTheme = 'light' | 'dark' | 'system';

export type Profile = {
  id: string; // references auth.users(id)
  full_name: string;
  display_name: string | null;
  avatar_url: string | null;
  account_status: AccountStatus;
  preferred_theme: PreferredTheme;
  created_at: string;
  updated_at: string;
};

export type Role = {
  id: string;
  name: string;
  slug: 'super_admin' | 'growth_associate' | string;
  description: string | null;
  is_system: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Permission = {
  id: string;
  permission_key: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type RolePermission = {
  id: string;
  role_id: string;
  permission_id: string;
  created_at: string;
};

export type UserRole = {
  id: string;
  user_id: string;
  role_id: string;
  assigned_at: string;
  assigned_by: string | null;
  role?: Role;
};

export type ApplicationStatus =
  | 'new'
  | 'under_review'
  | 'shortlisted'
  | 'interview_scheduled'
  | 'accepted'
  | 'rejected'
  | 'withdrawn';

export type ParticipationPreference = 'part_time' | 'full_time' | 'flexible';

export type Application = {
  id: string;
  application_number: string;
  full_name: string;
  email: string;
  normalized_email: string;
  phone_number: string;
  phone_country_code: string;
  country: string;
  city: string | null;
  participation_preference: ParticipationPreference;
  qualification: string | null;
  experience_description: string | null;
  skills: string[];
  languages: string[];
  portfolio_url: string | null;
  interest_reason: string;
  additional_comments: string | null;
  privacy_consent: boolean;
  status: ApplicationStatus;
  submitted_at: string;
  reviewed_at: string | null;
  reviewed_by: string | null;
  updated_at: string;
};

export type ApplicationEvent = {
  id: string;
  application_id: string;
  event_type: string;
  previous_status: string | null;
  new_status: string | null;
  notes: string | null;
  performed_by: string | null;
  created_at: string;
};

export type ApplicationNote = {
  id: string;
  application_id: string;
  author_id: string;
  author_name: string;
  content: string;
  created_at: string;
};

export type MeetingMode = 'google_meet' | 'zoom' | 'phone' | 'in_person';
export type InterviewStatus = 'scheduled' | 'rescheduled' | 'completed' | 'cancelled';

export type InterviewSchedule = {
  id: string;
  application_id: string;
  scheduled_at: string;
  timezone: string;
  meeting_mode: MeetingMode;
  meeting_url: string | null;
  additional_instructions: string | null;
  interviewer_id: string | null;
  interviewer_name: string | null;
  status: InterviewStatus;
  created_at: string;
  updated_at: string;
};

export type TeamMemberStatus = 'invitation_pending' | 'active' | 'inactive' | 'suspended';

export type TeamMember = {
  id: string;
  employee_id: string;
  user_id: string | null;
  application_id: string | null;
  full_name: string;
  email: string;
  phone: string;
  country: string;
  address: string | null;
  qualification: string | null;
  dob: string | null;
  role_id: string;
  participation_preference: ParticipationPreference;
  engagement_model: string;
  account_status: TeamMemberStatus;
  date_of_joining: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  role?: Role;
};

export type InquiryStatus = 'new' | 'reviewing' | 'contacted' | 'closed';

export type WebsiteInquiry = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  company_name: string | null;
  service_interest: string;
  message: string;
  status: InquiryStatus;
  internal_notes: string | null;
  submitted_at: string;
  updated_at: string;
};

export type EmailDeliveryLog = {
  id: string;
  recipient_email: string;
  email_type: string;
  subject: string;
  resend_id: string | null;
  status: 'sent' | 'failed' | 'queued';
  error_message: string | null;
  metadata: Record<string, any>;
  sent_at: string;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string; full_name: string };
        Update: Partial<Profile>;
        Relationships: [];
      };
      roles: {
        Row: Role;
        Insert: Partial<Role> & { name: string; slug: string };
        Update: Partial<Role>;
        Relationships: [];
      };
      permissions: {
        Row: Permission;
        Insert: Partial<Permission> & { permission_key: string; name: string };
        Update: Partial<Permission>;
        Relationships: [];
      };
      role_permissions: {
        Row: RolePermission;
        Insert: { role_id: string; permission_id: string };
        Update: Partial<RolePermission>;
        Relationships: [];
      };
      user_roles: {
        Row: UserRole;
        Insert: { user_id: string; role_id: string; assigned_by?: string | null };
        Update: Partial<UserRole>;
        Relationships: [];
      };
      applications: {
        Row: Application;
        Insert: Partial<Application> & {
          full_name: string;
          email: string;
          normalized_email: string;
          phone_number: string;
          participation_preference: ParticipationPreference;
          interest_reason: string;
        };
        Update: Partial<Application>;
        Relationships: [];
      };
      application_events: {
        Row: ApplicationEvent;
        Insert: Partial<ApplicationEvent> & { application_id: string; event_type: string };
        Update: Partial<ApplicationEvent>;
        Relationships: [];
      };
      application_notes: {
        Row: ApplicationNote;
        Insert: { application_id: string; author_id: string; author_name: string; content: string };
        Update: Partial<ApplicationNote>;
        Relationships: [];
      };
      interview_schedules: {
        Row: InterviewSchedule;
        Insert: Partial<InterviewSchedule> & { application_id: string; scheduled_at: string };
        Update: Partial<InterviewSchedule>;
        Relationships: [];
      };
      team_members: {
        Row: TeamMember;
        Insert: Partial<TeamMember> & {
          full_name: string;
          email: string;
          phone: string;
          role_id: string;
        };
        Update: Partial<TeamMember>;
        Relationships: [];
      };
      website_inquiries: {
        Row: WebsiteInquiry;
        Insert: Partial<WebsiteInquiry> & {
          full_name: string;
          email: string;
          service_interest: string;
          message: string;
        };
        Update: Partial<WebsiteInquiry>;
        Relationships: [];
      };
      email_delivery_logs: {
        Row: EmailDeliveryLog;
        Insert: Partial<EmailDeliveryLog> & {
          recipient_email: string;
          email_type: string;
          subject: string;
          status: 'sent' | 'failed' | 'queued';
        };
        Update: Partial<EmailDeliveryLog>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_super_admin: {
        Args: { lookup_user_id: string };
        Returns: boolean;
      };
      has_role: {
        Args: { lookup_user_id: string; role_slug: string };
        Returns: boolean;
      };
      has_permission: {
        Args: { lookup_user_id: string; perm_key: string };
        Returns: boolean;
      };
      get_user_roles: {
        Args: { lookup_user_id: string };
        Returns: Array<{
          role_id: string;
          role_name: string;
          role_slug: string;
        }>;
      };
      generate_application_number: {
        Args: Record<string, never>;
        Returns: string;
      };
      generate_employee_id: {
        Args: Record<string, never>;
        Returns: string;
      };
    };
  };
}
