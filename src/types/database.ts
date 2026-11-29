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
  type:
    | 'referral_status'
    | 'meeting_scheduled'
    | 'client_approved'
    | 'system'
    | 'profile_update'
    | 'success'
    | 'milestone'
    | 'commission'
    | 'payout_settled'
    | 'payment_verified';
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


export type PaymentStatus = 'recorded' | 'verified' | 'rejected' | 'reversed';
export type PaymentMethod = 'upi' | 'bank_transfer' | 'cash' | 'card' | 'other';

export type ClientPayment = {
  id: string;
  payment_number: string;
  client_id: string;
  commercial_id: string | null;
  amount: number;
  currency: 'INR' | 'USD';
  payment_method: PaymentMethod;
  transaction_reference: string;
  received_at: string;
  payment_notes: string | null;
  proof_attachment_url: string | null;
  status: PaymentStatus;
  verified_at: string | null;
  verified_by: string | null;
  rejection_reason: string | null;
  reversal_reason: string | null;
  reversed_at: string | null;
  reversed_by: string | null;
  created_at: string;
  updated_at: string;
};

export type CommissionPolicy = {
  id: string;
  policy_code: string;
  policy_name: string;
  country: string;
  currency: 'INR' | 'USD';
  standard_commission: number;
  milestone_client_count: number;
  milestone_commission_per_client: number;
  post_milestone_commission: number;
  eligibility_percentage: number;
  milestone_scope: 'lifetime' | 'yearly' | 'quarterly' | 'monthly';
  is_active: boolean;
  effective_from: string;
  effective_to: string | null;
  created_at: string;
  updated_at: string;
};

export type AssociateCommissionAssignment = {
  id: string;
  associate_id: string;
  policy_id: string;
  assigned_by: string | null;
  assigned_at: string;
};

export type CommissionEntitlementStatus = 'awaiting_qualification' | 'earned' | 'available' | 'partially_settled' | 'fully_settled' | 'on_hold' | 'adjusted';

export type CommissionEntitlement = {
  id: string;
  commission_number: string;
  associate_id: string;
  client_id: string;
  referral_id: string | null;
  policy_id: string;
  currency: 'INR' | 'USD';
  client_rank_at_qualification: number;
  base_entitlement: number;
  milestone_topup_amount: number;
  total_entitlement: number;
  total_settled_amount: number;
  status: CommissionEntitlementStatus;
  qualified_at: string;
  created_at: string;
  updated_at: string;
};

export type CommissionLedgerEntryType =
  | 'standard_commission'
  | 'milestone_topup'
  | 'special_bonus'
  | 'manual_adjustment'
  | 'settlement_payout'
  | 'payout_reservation'
  | 'reservation_release'
  | 'reversal';

export type CommissionLedgerEntry = {
  id: string;
  entry_number: string;
  entitlement_id: string | null;
  associate_id: string;
  client_id: string | null;
  entry_type: CommissionLedgerEntryType;
  amount: number;
  currency: 'INR' | 'USD';
  description: string;
  reference_id: string | null;
  created_by: string | null;
  created_at: string;
};

export type SpecialBonus = {
  id: string;
  associate_id: string;
  client_id: string | null;
  amount: number;
  currency: 'INR' | 'USD';
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'settled';
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
};

export type AssociatePayoutMethodType = 'upi' | 'bank_transfer' | 'international_wire' | 'paypal';

export type AssociatePayoutMethod = {
  id: string;
  associate_id: string;
  method_type: AssociatePayoutMethodType;
  is_primary: boolean;
  upi_id: string | null;
  upi_phone: string | null;
  bank_name: string | null;
  account_holder_name: string | null;
  account_number: string | null;
  masked_account_number: string | null;
  ifsc_code: string | null;
  swift_bic: string | null;
  iban: string | null;
  country: string;
  currency: 'INR' | 'USD';
  is_verified: boolean;
  created_at: string;
  updated_at: string;
};

export type PayoutRequestStatus = 'pending' | 'approved' | 'rejected' | 'paid' | 'cancelled';

export type PayoutRequest = {
  id: string;
  request_number: string;
  associate_id: string;
  requested_amount: number;
  currency: 'INR' | 'USD';
  payout_method_id: string | null;
  reason: string;
  status: PayoutRequestStatus;
  admin_notes: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  transaction_reference: string | null;
  proof_attachment_url: string | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PayoutBatch = {
  id: string;
  batch_number: string;
  title: string;
  period_start_date: string;
  period_end_date: string;
  currency: 'INR' | 'USD';
  total_amount: number;
  associate_count: number;
  status: 'draft' | 'processing' | 'completed' | 'cancelled';
  created_by: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PayoutBatchItem = {
  id: string;
  batch_id: string;
  associate_id: string;
  payout_method_id: string | null;
  payable_amount: number;
  currency: 'INR' | 'USD';
  status: 'pending' | 'approved' | 'paid' | 'failed' | 'on_hold';
  transaction_reference: string | null;
  proof_attachment_url: string | null;
  paid_at: string | null;
  notes: string | null;
  created_at: string;
};

export type ExpenseCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  display_order: number;
};

export type BusinessExpense = {
  id: string;
  expense_number: string;
  category_id: string;
  title: string;
  description: string | null;
  amount: number;
  currency: 'INR' | 'USD';
  payment_date: string;
  payment_method: 'upi' | 'bank_transfer' | 'credit_card' | 'debit_card' | 'cash' | 'other';
  vendor_name: string | null;
  related_client_id: string | null;
  receipt_url: string | null;
  recorded_by: string | null;
  is_direct_project_cost?: boolean;
  created_at: string;
  updated_at: string;
};

export type AssociateFinancialSummary = {
  currency: 'INR' | 'USD';
  total_earned: number;
  standard_earned: number;
  milestone_bonuses: number;
  special_bonuses: number;
  total_settled: number;
  pending_reservations: number;
  available_balance: number;
  qualifying_client_count: number;
  milestone_target: number;
  milestone_achieved: boolean;
};


// ==============================================================================
// PHASE 5: MESSAGING, PROJECTS, AUDIT LOGS TYPES
// ==============================================================================

export type ConversationStatus = 'active' | 'archived' | 'blocked';

export type Conversation = {
  id: string;
  associate_id: string;
  last_message_at: string;
  last_message_preview: string | null;
  associate_unread_count: number;
  admin_unread_count: number;
  status: ConversationStatus;
  created_at: string;
  updated_at: string;
};

export type SenderType = 'associate' | 'admin' | 'system';
export type MessageType = 'text' | 'quick_template' | 'referral_card' | 'meeting_card' | 'attachment';

export type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  sender_type: SenderType;
  content: string;
  message_type: MessageType;
  metadata: Record<string, any>;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
};

export type MessageAttachment = {
  id: string;
  message_id: string;
  file_name: string;
  file_size: number;
  mime_type: string;
  storage_path: string;
  created_at: string;
};

export type QuickMessageTemplate = {
  id: string;
  title: string;
  content: string;
  category: 'referral_update' | 'meeting_notice' | 'onboarding' | 'general';
  is_active: boolean;
  display_order: number;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ProjectPriority = 'low' | 'medium' | 'high' | 'urgent';
export type ProjectStatus =
  | 'not_started'
  | 'planning'
  | 'in_progress'
  | 'client_review'
  | 'revision'
  | 'on_hold'
  | 'completed'
  | 'cancelled';

export type Project = {
  id: string;
  project_number: string;
  client_id: string;
  name: string;
  description: string | null;
  scope_of_work: string | null;
  priority: ProjectPriority;
  status: ProjectStatus;
  project_manager_id: string | null;
  start_date: string | null;
  expected_completion_date: string | null;
  actual_completion_date: string | null;
  associate_visible: boolean;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ProjectService = {
  id: string;
  project_id: string;
  service_id: string;
  created_at: string;
};

export type ProjectRole =
  | 'project_manager'
  | 'lead_developer'
  | 'developer'
  | 'designer'
  | 'content_creator'
  | 'marketer'
  | 'qa_specialist';

export type ProjectMember = {
  id: string;
  project_id: string;
  user_id: string;
  role_in_project: ProjectRole;
  assigned_at: string;
  assigned_by: string | null;
};

export type ProjectMilestone = {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  start_date: string | null;
  due_date: string | null;
  completion_date: string | null;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  display_order: number;
  responsible_member_id: string | null;
  created_at: string;
  updated_at: string;
};

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'completed' | 'blocked';

export type ProjectTask = {
  id: string;
  task_number: string;
  project_id: string;
  milestone_id: string | null;
  title: string;
  description: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  assigned_to: string | null;
  due_date: string | null;
  completed_at: string | null;
  internal_notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ProjectActivityLog = {
  id: string;
  project_id: string;
  actor_id: string | null;
  action_type: 'created' | 'status_change' | 'member_assigned' | 'milestone_completed' | 'task_updated' | 'note_added';
  description: string;
  metadata: Record<string, any>;
  created_at: string;
};

export type AuditLog = {
  id: string;
  actor_id: string | null;
  actor_role: string | null;
  actor_email: string | null;
  action: string;
  entity_type: 'recruitment' | 'employee' | 'crm' | 'finance' | 'messaging' | 'project' | 'system';
  entity_id: string | null;
  metadata: Record<string, any>;
  ip_address: string | null;
  status: 'success' | 'failure';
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
      client_payments: {
        Row: ClientPayment;
        Insert: Partial<ClientPayment> & { client_id: string; amount: number; transaction_reference: string; payment_method: PaymentMethod };
        Update: Partial<ClientPayment>;
        Relationships: [];
      };
      commission_policies: {
        Row: CommissionPolicy;
        Insert: Partial<CommissionPolicy> & { policy_code: string; policy_name: string };
        Update: Partial<CommissionPolicy>;
        Relationships: [];
      };
      associate_commission_assignments: {
        Row: AssociateCommissionAssignment;
        Insert: Partial<AssociateCommissionAssignment> & { associate_id: string; policy_id: string };
        Update: Partial<AssociateCommissionAssignment>;
        Relationships: [];
      };
      commission_entitlements: {
        Row: CommissionEntitlement;
        Insert: Partial<CommissionEntitlement> & { associate_id: string; client_id: string; policy_id: string; client_rank_at_qualification: number; base_entitlement: number; total_entitlement: number };
        Update: Partial<CommissionEntitlement>;
        Relationships: [];
      };
      commission_ledger_entries: {
        Row: CommissionLedgerEntry;
        Insert: Partial<CommissionLedgerEntry> & { associate_id: string; entry_type: CommissionLedgerEntryType; amount: number; description: string };
        Update: Partial<CommissionLedgerEntry>;
        Relationships: [];
      };
      special_bonuses: {
        Row: SpecialBonus;
        Insert: Partial<SpecialBonus> & { associate_id: string; amount: number; reason: string };
        Update: Partial<SpecialBonus>;
        Relationships: [];
      };
      associate_payout_methods: {
        Row: AssociatePayoutMethod;
        Insert: Partial<AssociatePayoutMethod> & { associate_id: string; method_type: AssociatePayoutMethodType };
        Update: Partial<AssociatePayoutMethod>;
        Relationships: [];
      };
      payout_requests: {
        Row: PayoutRequest;
        Insert: Partial<PayoutRequest> & { associate_id: string; requested_amount: number; reason: string };
        Update: Partial<PayoutRequest>;
        Relationships: [];
      };
      payout_batches: {
        Row: PayoutBatch;
        Insert: Partial<PayoutBatch> & { title: string; period_start_date: string; period_end_date: string };
        Update: Partial<PayoutBatch>;
        Relationships: [];
      };
      payout_batch_items: {
        Row: PayoutBatchItem;
        Insert: Partial<PayoutBatchItem> & { batch_id: string; associate_id: string; payable_amount: number };
        Update: Partial<PayoutBatchItem>;
        Relationships: [];
      };
      expense_categories: {
        Row: ExpenseCategory;
        Insert: Partial<ExpenseCategory> & { name: string; slug: string };
        Update: Partial<ExpenseCategory>;
        Relationships: [];
      };
      business_expenses: {
        Row: BusinessExpense;
        Insert: Partial<BusinessExpense> & { category_id: string; title: string; amount: number; payment_method: 'upi' | 'bank_transfer' | 'credit_card' | 'debit_card' | 'cash' | 'other' };
        Update: Partial<BusinessExpense>;
        Relationships: [];
      };
      conversations: {
        Row: Conversation;
        Insert: Partial<Conversation> & { associate_id: string };
        Update: Partial<Conversation>;
        Relationships: [];
      };
      messages: {
        Row: Message;
        Insert: Partial<Message> & { conversation_id: string; sender_id: string; sender_type: SenderType; content: string };
        Update: Partial<Message>;
        Relationships: [];
      };
      message_attachments: {
        Row: MessageAttachment;
        Insert: Partial<MessageAttachment> & { message_id: string; file_name: string; file_size: number; mime_type: string; storage_path: string };
        Update: Partial<MessageAttachment>;
        Relationships: [];
      };
      quick_message_templates: {
        Row: QuickMessageTemplate;
        Insert: Partial<QuickMessageTemplate> & { title: string; content: string; category: 'referral_update' | 'meeting_notice' | 'onboarding' | 'general' };
        Update: Partial<QuickMessageTemplate>;
        Relationships: [];
      };
      projects: {
        Row: Project;
        Insert: Partial<Project> & { client_id: string; name: string };
        Update: Partial<Project>;
        Relationships: [];
      };
      project_services: {
        Row: ProjectService;
        Insert: Partial<ProjectService> & { project_id: string; service_id: string };
        Update: Partial<ProjectService>;
        Relationships: [];
      };
      project_members: {
        Row: ProjectMember;
        Insert: Partial<ProjectMember> & { project_id: string; user_id: string; role_in_project: ProjectRole };
        Update: Partial<ProjectMember>;
        Relationships: [];
      };
      project_milestones: {
        Row: ProjectMilestone;
        Insert: Partial<ProjectMilestone> & { project_id: string; title: string };
        Update: Partial<ProjectMilestone>;
        Relationships: [];
      };
      project_tasks: {
        Row: ProjectTask;
        Insert: Partial<ProjectTask> & { project_id: string; title: string };
        Update: Partial<ProjectTask>;
        Relationships: [];
      };
      project_activity_logs: {
        Row: ProjectActivityLog;
        Insert: Partial<ProjectActivityLog> & { project_id: string; action_type: 'created' | 'status_change' | 'member_assigned' | 'milestone_completed' | 'task_updated' | 'note_added'; description: string };
        Update: Partial<ProjectActivityLog>;
        Relationships: [];
      };
      audit_logs: {
        Row: AuditLog;
        Insert: Partial<AuditLog> & { action: string; entity_type: 'recruitment' | 'employee' | 'crm' | 'finance' | 'messaging' | 'project' | 'system' };
        Update: Partial<AuditLog>;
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
      generate_payment_number: {
        Args: Record<string, never>;
        Returns: string;
      };
      generate_commission_number: {
        Args: Record<string, never>;
        Returns: string;
      };
      generate_payout_batch_number: {
        Args: Record<string, never>;
        Returns: string;
      };
      generate_payout_number: {
        Args: Record<string, never>;
        Returns: string;
      };
      generate_expense_number: {
        Args: Record<string, never>;
        Returns: string;
      };
      generate_ledger_entry_number: {
        Args: Record<string, never>;
        Returns: string;
      };
      get_associate_financial_summary: {
        Args: { p_associate_id: string; p_currency?: string };
        Returns: AssociateFinancialSummary;
      };
      qualify_client_commission: {
        Args: { p_client_id: string; p_admin_id: string };
        Returns: { success: boolean; qualified?: boolean; client_rank?: number; entitlement_amount?: number; error?: string; message?: string };
      };
      verify_client_payment_transaction: {
        Args: { p_payment_id: string; p_admin_id: string };
        Returns: { success: boolean; payment_id?: string; verified_total?: number; threshold?: number; commission_qualified?: boolean; error?: string; message?: string };
      };
      request_emergency_payout_transaction: {
        Args: { p_associate_id: string; p_amount: number; p_currency: string; p_reason: string; p_payout_method_id?: string | null };
        Returns: { success: boolean; request_id?: string; request_number?: string; amount?: number; currency?: string; error?: string };
      };
      complete_payout_request_transaction: {
        Args: { p_request_id: string; p_admin_id: string; p_tx_reference: string; p_notes?: string | null };
        Returns: { success: boolean; error?: string; message?: string };
      };
      get_or_create_associate_conversation: {
        Args: { p_associate_id: string };
        Returns: string;
      };
      send_usolve_message: {
        Args: {
          p_conversation_id: string;
          p_sender_id: string;
          p_content: string;
          p_message_type?: string;
          p_metadata?: Record<string, any>;
        };
        Returns: { success: boolean; message_id?: string; created_at?: string; sender_type?: string; error?: string };
      };
      mark_conversation_read: {
        Args: { p_conversation_id: string; p_user_id: string };
        Returns: { success: boolean; error?: string };
      };
      log_audit_event: {
        Args: {
          p_actor_id: string;
          p_action: string;
          p_entity_type: string;
          p_entity_id?: string | null;
          p_metadata?: Record<string, any>;
          p_status?: string;
          p_actor_role?: string | null;
          p_actor_email?: string | null;
          p_ip_address?: string | null;
        };
        Returns: string;
      };
      generate_project_number: {
        Args: Record<string, never>;
        Returns: string;
      };
      generate_task_number: {
        Args: Record<string, never>;
        Returns: string;
      };

    };
  };
}
