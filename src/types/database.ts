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

// ==============================================================================
// PHASE 3 TYPES: SERVICES, PRICING, PROSPECTS, CRM & NOTIFICATIONS
// ==============================================================================

export type ServiceCategory = 'web' | 'software' | 'marketing' | 'content' | 'mobile' | 'enterprise';

export type Service = {
  id: string;
  name: string;
  slug: string;
  category: ServiceCategory;
  short_description: string;
  full_description: string | null;
  deliverables: string[];
  icon_name: string | null;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type PricingTier = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_custom_quote: boolean;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type ServiceTierPrice = {
  id: string;
  service_id: string;
  tier_id: string;
  currency: 'INR' | 'USD';
  amount: number | null;
  custom_quote_label: string | null;
  deliverables_override: string[] | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  service?: Service;
  tier?: PricingTier;
};

export type ProspectStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'contacting_client'
  | 'meeting_scheduled'
  | 'proposal_in_progress'
  | 'negotiation'
  | 'approved'
  | 'rejected'
  | 'lost'
  | 'duplicate';

export type Prospect = {
  id: string;
  prospect_number: string;
  referral_number: string | null;
  referrer_id: string;
  referrer_team_member_id: string | null;
  customer_name: string;
  company_name: string | null;
  email: string | null;
  normalized_email: string | null;
  phone: string;
  normalized_phone: string;
  country_code: string;
  country: string;
  city: string | null;
  requirement_description: string;
  business_objective: string | null;
  preferred_contact_time: string | null;
  estimated_budget_range: string | null;
  additional_notes: string | null;
  status: ProspectStatus;
  is_forwarded: boolean;
  forwarded_at: string | null;
  reviewed_at: string | null;
  reviewed_by: string | null;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
  services?: Service[];
  events?: ReferralEvent[];
  meetings?: CrmMeeting[];
  referrer_name?: string;
  referrer_employee_id?: string;
};

export type ProspectService = {
  id: string;
  prospect_id: string;
  service_id: string;
  created_at: string;
  service?: Service;
};

export type ReferralEvent = {
  id: string;
  prospect_id: string;
  event_type: string;
  previous_status: string | null;
  new_status: string | null;
  actor_id: string | null;
  actor_role: string | null;
  public_notes: string | null;
  created_at: string;
};

export type CrmInternalNote = {
  id: string;
  prospect_id: string;
  author_id: string;
  author_name: string;
  note: string;
  created_at: string;
};

export type ClientStatus = 'active' | 'completed' | 'churned' | 'on_hold';

export type Client = {
  id: string;
  client_id: string;
  original_prospect_id: string | null;
  referrer_id: string | null;
  referrer_team_member_id: string | null;
  client_name: string;
  company_name: string | null;
  email: string | null;
  phone: string;
  normalized_phone: string;
  country: string;
  city: string | null;
  status: ClientStatus;
  approved_at: string;
  approved_by: string | null;
  assigned_account_manager: string | null;
  created_at: string;
  updated_at: string;
  services?: Service[];
  commercials?: ClientCommercial;
  referrer_name?: string;
  referrer_employee_id?: string;
};

export type ClientService = {
  id: string;
  client_id: string;
  service_id: string;
  status: string;
  created_at: string;
};

export type ClientCommercial = {
  id: string;
  client_id: string;
  currency: 'INR' | 'USD';
  estimated_project_value: number | null;
  proposed_contract_amount: number | null;
  agreed_project_amount: number | null;
  confidential_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type CrmMeeting = {
  id: string;
  prospect_id: string;
  title: string;
  meeting_date: string;
  timezone: string;
  meeting_mode: MeetingMode;
  meeting_url: string | null;
  status: 'scheduled' | 'rescheduled' | 'completed' | 'cancelled';
  scheduled_by: string | null;
  associate_visible_notes: string | null;
  internal_admin_notes: string | null;
  created_at: string;
};

export type AppNotification = {
  id: string;
  recipient_id: string;
  title: string;
  message: string;
  type: 'referral_status' | 'meeting_scheduled' | 'client_approved' | 'system' | 'profile_update';
  related_prospect_id: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
};

export type ProfileChangeRequest = {
  id: string;
  user_id: string;
  requested_full_name: string | null;
  requested_email: string | null;
  requested_phone: string | null;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewed_by: string | null;
  reviewed_at: string | null;
  admin_notes: string | null;
  created_at: string;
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
      services: {
        Row: Service;
        Insert: Partial<Service> & {
          name: string;
          slug: string;
          category: ServiceCategory;
          short_description: string;
        };
        Update: Partial<Service>;
        Relationships: [];
      };
      pricing_tiers: {
        Row: PricingTier;
        Insert: Partial<PricingTier> & {
          name: string;
          slug: string;
        };
        Update: Partial<PricingTier>;
        Relationships: [];
      };
      service_tier_prices: {
        Row: ServiceTierPrice;
        Insert: Partial<ServiceTierPrice> & {
          service_id: string;
          tier_id: string;
          currency: 'INR' | 'USD';
        };
        Update: Partial<ServiceTierPrice>;
        Relationships: [];
      };
      prospects: {
        Row: Prospect;
        Insert: Partial<Prospect> & {
          referrer_id: string;
          customer_name: string;
          phone: string;
          normalized_phone: string;
          requirement_description: string;
        };
        Update: Partial<Prospect>;
        Relationships: [];
      };
      prospect_services: {
        Row: ProspectService;
        Insert: {
          prospect_id: string;
          service_id: string;
        };
        Update: Partial<ProspectService>;
        Relationships: [];
      };
      referral_events: {
        Row: ReferralEvent;
        Insert: Partial<ReferralEvent> & {
          prospect_id: string;
          event_type: string;
        };
        Update: Partial<ReferralEvent>;
        Relationships: [];
      };
      crm_internal_notes: {
        Row: CrmInternalNote;
        Insert: {
          prospect_id: string;
          author_id: string;
          author_name: string;
          note: string;
        };
        Update: Partial<CrmInternalNote>;
        Relationships: [];
      };
      clients: {
        Row: Client;
        Insert: Partial<Client> & {
          client_name: string;
          phone: string;
          normalized_phone: string;
        };
        Update: Partial<Client>;
        Relationships: [];
      };
      client_services: {
        Row: ClientService;
        Insert: {
          client_id: string;
          service_id: string;
          status?: string;
        };
        Update: Partial<ClientService>;
        Relationships: [];
      };
      client_commercials: {
        Row: ClientCommercial;
        Insert: Partial<ClientCommercial> & {
          client_id: string;
        };
        Update: Partial<ClientCommercial>;
        Relationships: [];
      };
      crm_meetings: {
        Row: CrmMeeting;
        Insert: Partial<CrmMeeting> & {
          prospect_id: string;
          title: string;
          meeting_date: string;
          meeting_mode: MeetingMode;
        };
        Update: Partial<CrmMeeting>;
        Relationships: [];
      };
      notifications: {
        Row: AppNotification;
        Insert: Partial<AppNotification> & {
          recipient_id: string;
          title: string;
          message: string;
          type: 'referral_status' | 'meeting_scheduled' | 'client_approved' | 'system' | 'profile_update';
        };
        Update: Partial<AppNotification>;
        Relationships: [];
      };
      profile_change_requests: {
        Row: ProfileChangeRequest;
        Insert: Partial<ProfileChangeRequest> & {
          user_id: string;
          reason: string;
        };
        Update: Partial<ProfileChangeRequest>;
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
      generate_prospect_number: {
        Args: Record<string, never>;
        Returns: string;
      };
      generate_referral_number: {
        Args: Record<string, never>;
        Returns: string;
      };
      generate_client_id: {
        Args: Record<string, never>;
        Returns: string;
      };
      check_prospect_duplicate: {
        Args: { p_phone: string; p_email?: string | null };
        Returns: { is_duplicate: boolean; message?: string };
      };
      submit_referral_transaction: {
        Args: { p_prospect_id: string; p_user_id: string };
        Returns: { success: boolean; referral_number?: string; error?: string; is_duplicate?: boolean; message?: string };
      };
      approve_client_transaction: {
        Args: {
          p_prospect_id: string;
          p_admin_id: string;
          p_currency?: string;
          p_agreed_amount?: number | null;
          p_commercial_notes?: string | null;
        };
        Returns: { success: boolean; client_id?: string; error?: string; message?: string };
      };
    };
  };
}
