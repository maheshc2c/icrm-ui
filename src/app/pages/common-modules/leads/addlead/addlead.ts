import { Component, OnInit, HostListener, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient, HttpHeaders } from '@angular/common/http';

import { Pageheader } from '../../../../shared/pageheader/pageheader';
import { ModalComponent } from '../../../../shared/modal/modal';
import { DataTable } from '../../../../shared/data-table/data-table';

// Services
import { Leadservice } from '../../../../service/leadservice';
import { AuthService } from '../../../../service/auth-service';
import { Customerservice } from '../../../../service/customerservice';
import { Adminservice } from '../../../../service/adminservice';
import { ConfirmDialogService } from '../../../../service/confirm-dialog.service';
import { ToastService } from '../../../../service/toast.service';
import { environment } from '../../../../../environments/environment';

interface FormField {
  name: string;
  label: string;
  type: string;
  required?: boolean;
  options?: { label: string; value: any }[];
  placeholder?: string;
}

interface ContractNoteErrors {
  quoteRevisionId?: string;
  purchaseOrderNo?: string;
  dateOfPurchaseOrder?: string;
  institutionCode?: string;
  billingToParty?: string;
  general?: string;
  [key: string]: string | undefined;
}

@Component({
  selector: 'app-addlead',
  standalone: true,
  imports: [CommonModule, FormsModule, Pageheader, ModalComponent, DataTable],
  templateUrl: './addlead.html',
  styleUrl: './addlead.css'
})
export class AddleadComponent implements OnInit {
  
  breadcrumbs = [
    { label: 'Home', route: '/sales-manager-dashboard' },
    { label: 'Lead' }
  ];

  isEditMode = false;
  leadId: number | null = null;
  rawLeadStatus: number = 0;
  activeTab: string = 'Lead Details';
  showDetailsModal = false;
  originalLeadData: any = null;
  opportunities: any[] = [];
  isReadOnly = false;
  showCustomerDetailsModal = false;
  selectedCustomer: any = null;
  showInstallationBaseDetailsModal = false;
  installationBaseDetails: any[] = [];
  
  assignType: 'self' | 'others' = 'self';
  assignUsers: any[] = [];
  selectedAssignUserId: any = '';

  // Validation errors
  errors: { [key: string]: string } = {};
  
  tabs = ['Lead Details', 'Opportunities', 'Quote', 'Contract Note'];

  /* ================= OPPORTUNITIES DATA TABLE ================= */
  oppColumns = [
    { header: 'ID', field: 'id' },
    { header: 'Product', field: 'productAndCategory' },
    { header: 'Quantity', field: 'qty' },
    { header: 'Stage', field: 'stage' },
    { header: 'Category', field: 'category' },
    { header: 'Probability', field: 'probability' }
  ];

  /* ================= QUOTE DATA TABLE ================= */
  quoteColumns = [
    { header: 'Quote ID', field: 'quoteId' },
    { header: 'Opportunity Details', field: 'opportunityDetails' },
    { header: 'Discount', field: 'discount' },
    { header: 'Current Stage', field: 'currentStage' },
    { header: 'Status', field: 'quoteStatus' },
    { header: 'Final Approver', field: 'finalApprover' },
    { header: 'Revisions', field: 'revisions' }
  ];

  quotes: any[] = [];

  /* ================= QUOTE MODAL STATE ================= */
  showAddQuoteModal = false;
  showRevisionHistoryModal = false;
  showQuoteRevisionModal = false;

  /* ================= QUOTE MODAL FORM ================= */
  quoteForm: any = {
    opportunityId: '',
    billingInfoId: '',
    dealerCommission: '',
    companyId: ''
  };
  quoteOpportunities: any[] = [];
  quoteBillingOptions: any[] = [];
  quoteCompanyOptions: any[] = [];
  quoteDealerOptions: any[] = [];
  quoteSubmitting: boolean = false;

  /* ================= CONTRACT NOTE DATA TABLE ================= */
  contractNoteColumns = [
    { header: 'C Note ID', field: 'cNoteId' },
    { header: 'Quote Ref ID', field: 'quoteRefId' },
    { header: 'Billing', field: 'billing' },
    { header: 'Discount', field: 'discount' },
    { header: 'PO Number', field: 'poNumber' },
    { header: 'PO Date', field: 'poDate' },
    { header: 'SO Number', field: 'soNumber' },
    { header: 'Stage', field: 'stage' }
  ];

  contractNotes: any[] = [];

  contractNoteCurrentPage = 1;
  contractNotePageSize = 10;
  contractNoteTotalElements = 0;
  contractNoteTotalPages = 1;

  /* ================= CONTRACT NOTE MODAL STATE ================= */
  showAddContractNoteModal = false;
  contractNoteFormModel: any = {
    quoteRevisionId: '',
    purchaseOrderNo: '',
    dateOfPurchaseOrder: '',
    institutionCode: '',
    billingToParty: ''
  };
  contractNoteQuoteOptions: any[] = [];
  contractNoteErrors: ContractNoteErrors = {};
  contractNoteSubmitting = false;

  /* ================= OPPORTUNITY MODAL STATE ================= */
  showOppModal = false;
  openOppDropdown: string | null = null;
  oppSearchQueries: any = {};

  oppFields: any[] = [
    // Row 1
    { name: 'productCategoryId', label: 'Business unit', type: 'select', options: [], required: true },
    { name: 'decisionMaker1', label: 'Decision Maker1', type: 'select', options: [], required: true, isSearchable: true },
    // Row 2
    { name: 'productGroupId', label: 'Product Segment', type: 'select', options: [], required: true },
    { name: 'decisionMaker2', label: 'Decision Maker2', type: 'select', options: [], isSearchable: true },
    // Row 3
    { name: 'productId', label: 'Product Name', type: 'select', options: [], required: true, isSearchable: true },
    { name: 'decisionMaker3', label: 'Decision Maker3', type: 'select', options: [], isSearchable: true },
    // Row 4
    { name: 'expectedOrderConclusion', label: 'Expected Order Conclusion Date', type: 'date', required: true },
    { name: 'decisionMaker4', label: 'Decision Maker4', type: 'select', options: [], isSearchable: true },
    // Row 5
    { name: 'quantity', label: 'Quantity', type: 'number', required: true },
    { name: 'decisionMaker5', label: 'Decision Maker5', type: 'select', options: [], isSearchable: true },
    // Row 6
    { name: 'fundSourceId', label: 'Source of Funding', type: 'select', options: [], required: true },
    { name: 'relationshipId', label: 'Relationship with Decision Maker', type: 'select', options: [], required: true },
    // Row 7
    { name: 'expectedInvoicingDate', label: 'Expected Invoice Date', type: 'date' },
    { name: 'status', label: 'Status', type: 'select', options: [], required: true },
    // Row 8
    { name: 'competitors', label: 'Competitors', type: 'select', options: [], isSearchable: true, isMultiSelect: true }
  ];

  oppModel: any = {
    productCategoryId: '',
    decisionMaker1: '',
    productGroupId: '',
    decisionMaker2: '',
    productId: '',
    decisionMaker3: '',
    quantity: null,
    decisionMaker4: '',
    fundSourceId: '',
    decisionMaker5: '',
    relationshipId: '',
    status: '',
    expectedOrderConclusion: '',
    expectedInvoicingDate: '',
    competitors: ''
  };

  /* ================= DROPDOWN DATA ================= */
  customersData: any[] = [];
  contactPersonsData: any[] = [];
  filteredContactPersons: any[] = [];

  leadForm: any = {
    source: '',
    campaign: '',
    referralName: '',
    customer: '' as string | number,
    rapportWithCustomer: '',
    contact1: '' as string | number,
    contact2: '' as string | number,
    purchasePotentialRs: '',
    purchasePotential: '',
    projectType: '',
    siteReadiness: '',
    visitRequirement: '',
    resourceRequirement: '',
    resourceRequiredDetails: '',
    distributor: '',
    commentLine1: '',
    commentLine2: ''
  };

  leadFields: FormField[] = [
    {
      name: 'source',
      label: 'Source of Lead',
      type: 'select',
      required: true,
      options: []
    },
    {
      name: 'campaign',
      label: 'Campaign',
      type: 'select',
      required: true,
      options: []
    },
    {
      name: 'referralName',
      label: 'Referral Name',
      type: 'text',
      required: true,
      placeholder: 'Referral Name'
    },
    {
      name: 'customer',
      label: 'Customer',
      type: 'select',
      required: true,
      options: []
    },
    {
      name: 'rapportWithCustomer',
      label: 'Rapport with Customer',
      type: 'select',
      required: true,
      options: []
    },
    {
      name: 'contact1',
      label: 'Contact Person 1',
      type: 'select',
      required: true,
      options: []
    },
    {
      name: 'contact2',
      label: 'Contact Person 2',
      type: 'select',
      options: []
    },
    {
      name: 'purchasePotentialRs',
      label: 'Purchase Potential (Rs)',
      type: 'number',
      required: true,
      placeholder: 'Enter amount in Rs'
    },
    {
      name: 'purchasePotential',
      label: 'Purchase Potential',
      type: 'text',
      placeholder: 'Enter purchase potential details'
    },
    {
      name: 'projectType',
      label: 'Project Type',
      type: 'select',
      required: true,
      options: []
    },
    {
      name: 'siteReadiness',
      label: 'Site Readiness',
      type: 'select',
      required: true,
      options: []
    },
    {
      name: 'visitRequirement',
      label: 'Visit Requirement',
      type: 'radio',
      required: false,
      options: [
        { label: 'Yes', value: 'Yes' },
        { label: 'No', value: 'No' }
      ]
    },
    {
      name: 'resourceRequirement',
      label: 'Resource Requirement',
      type: 'radio',
      required: false,
      options: [
        { label: 'Yes', value: 'Yes' },
        { label: 'No', value: 'No' }
      ]
    },
    {
      name: 'resourceRequiredDetails',
      label: 'Resource Required Information',
      type: 'textarea',
      required: true,
      placeholder: 'Enter resource required details'
    },
    {
      name: 'distributor',
      label: 'Distributor',
      type: 'select',
      options: []
    },
    {
      name: 'commentLine1',
      label: 'Comment Line 1',
      type: 'textarea'
    },
    {
      name: 'commentLine2',
      label: 'Comment Line 2',
      type: 'textarea'
    }
  ];

  openCustomerDropdown: boolean = false;
  filteredCustomerOptions: any[] = [];
  customerSearchTerm: string = '';

  openContact1Dropdown: boolean = false;
  filteredContact1Options: any[] = [];
  contact1SearchTerm: string = '';

  openContact2Dropdown: boolean = false;
  filteredContact2Options: any[] = [];
  contact2SearchTerm: string = '';

  constructor(
    private readonly router: Router,
    private readonly route: ActivatedRoute,
    private readonly leadservice: Leadservice,
    private readonly auth: AuthService,
    private readonly customerService: Customerservice,
    private readonly adminService: Adminservice,
    private readonly confirmService: ConfirmDialogService,
    private readonly toastService: ToastService,
    private readonly http: HttpClient,
    private readonly cdr: ChangeDetectorRef
  ) {}

  private getHomeRoute(): string {
    if (typeof window !== 'undefined' && window.localStorage) {
      const role = localStorage.getItem('role')?.trim();
      if (role) {
        const normalizedRole = role.replace(/[\s_]+/g, '').toUpperCase();
        switch (normalizedRole) {
          case 'SUPERADMIN':
            return '/superadmindashboard';
          case 'ADMIN':
            return '/admindashboard';
          case 'ADMINMARKETING':
            return '/adminmarketingdashboard';
          case 'SALESDIRECTOR':
            return '/sddashboard';
          case 'REGIONALBRANCHHEAD':
            return '/regional-branch-head-dashboard';
          case 'REGIONALSALESMANAGER':
            return '/regional-sales-manager-dashboard';
          case 'NATIONALSALESMANAGER':
            return '/national-sales-manager-dashboard';
          case 'GLOBALHEAD':
            return '/globalhead-dashboard';
          case 'COUNTRYHEAD':
            return '/country-head';
          case 'CUSTOMERINTERACTIONCENTER':
            return '/Approve-Leads';
          case 'OTR':
            return '/Cnotedownload';
          case 'SALESENGINEER':
          case 'SALESMANAGER':
          default:
            return '/sales-manager-dashboard';
        }
      }
    }
    return '/sales-manager-dashboard';
  }

  /* ================= INIT ================= */
  ngOnInit(): void {
    console.log('AddLead component initialized');
    (window as any).debugLeads = this;

    this.breadcrumbs = [
      { label: 'Home', route: this.getHomeRoute() },
      { label: 'Lead' }
    ];
    
    this.route.params.subscribe(params => {
      if (params['id']) {
        this.isEditMode = true;
        this.leadId = +params['id'];
        console.log('Edit mode enabled for Lead ID:', this.leadId);
        
        // Also check if readOnly query parameter is present
        this.isReadOnly = this.route.snapshot.queryParams['readOnly'] === 'true';

        this.route.queryParams.subscribe(q => {
          if (q['success'] === 'true') {
            this.toastService.success('Success! New revision to Quote has been Added successfully!!');
            this.activeTab = 'Quote';
          }
        });
        
        // Update breadcrumbs for edit/view mode
        if (this.isReadOnly) {
          this.breadcrumbs = [
            { label: 'Home', route: this.getHomeRoute() },
            { label: 'Closed Leads', route: '/salesmanager/closed-leads' },
            { label: 'Lead ID - ' + this.leadId }
          ];
        } else {
          this.breadcrumbs = [
            { label: 'Home', route: this.getHomeRoute() },
            { label: 'Open Leads', route: '/openleads' },
            { label: 'Lead ID - ' + this.leadId }
          ];
        }

        // Load existing lead details, opportunities, quotes, and contract notes immediately
        this.loadLeadData(this.leadId);
        this.fetchOpportunities(this.leadId);
        this.loadQuotes();
        this.loadContractNoteDetails();
      }
    });

    this.loadDropdowns();
  }

  /* ================= CONTRACT NOTE QUOTE OPTIONS LOAD ================= */
  loadContractNoteQuoteOptions(): void {
    const baseUrl = `${environment.baseUrl}/contractnote/quote`;
    const url = this.leadId ? `${baseUrl}?leadId=${this.leadId}` : baseUrl;
    const token = this.auth.getToken?.();
    let headers = new HttpHeaders();
    if (token) {
      headers = headers.set('Authorization', 'Bearer ' + token);
    }

    this.http.get<any[]>(url, { headers }).subscribe({
      next: (data) => {
        // Map API response to { id, label } shape used by the template
        this.contractNoteQuoteOptions = (data || []).map(item => ({
          id: item.quoteRevisionId ?? item.id ?? item.quoteId,
          label: item.label ?? item.quoteRefId ?? item.customerName ?? (item.quoteId ? ('Quote #' + item.quoteId) : item.name) ?? JSON.stringify(item),
          quoteId: item.quoteId,
          quoteRevisionId: item.quoteRevisionId,
          quoteRefId: item.quoteRefId ?? item.customerName,
          raw: item
        }));
      },
      error: (err) => {
        console.error('Failed to load contract note quote options:', err);
        if (err && err.status === 403) {
          this.toastService.error('Access denied loading Quote options. Please login or check permissions.');
        } else {
          this.toastService.error('Failed to load Quote options.');
        }
      }
    });
  }

  loadContractNoteDetails(): void {
    if (!this.leadId) {
      return;
    }

    const payload = {
      leadId: String(this.leadId),
      pagination: {
        pageNumber: this.contractNoteCurrentPage - 1,
        pageSize: this.contractNotePageSize,
        sortBy: '',
        sortOrder: ''
      }
    };

    this.leadservice.getContractNoteDetails(payload).subscribe({
      next: (response: any) => {
        const notes = response?.content ?? response?.data?.content ?? response?.data ?? response?.contractNotes ?? response;
        const rows = Array.isArray(notes) ? notes : [];

        this.contractNoteTotalElements = response?.totalElements ?? response?.data?.totalElements ?? response?.content?.totalElements ?? rows.length;
        this.contractNoteTotalPages = Math.max(1, Math.ceil(this.contractNoteTotalElements / this.contractNotePageSize));

        // const mappedRows = rows.map((item: any, index: number) => ({
        //   id: item.contractNoteId ?? item.id ?? item.cNoteId ?? index + 1,
        //   cNoteId: item.contractNoteId ?? item.cNoteId ?? item.id ?? index + 1,
        //   quoteRefId: item.quoteReferenceId ?? item.quoteRefId ?? item.quoteId ?? item.quoteReference ?? 'N/A',
        //   billing: item.billing ?? item.billingToParty ?? item.billingParty ?? 'N/A',
        //   discount: item.discount ?? item.discountPercentage ?? '0%',
        //   poNumber: item.poNumber ?? item.poNo ?? item.purchaseOrderNo ?? 'N/A',
        //   poDate: item.poDate ?? item.dateOfPurchaseOrder ?? 'N/A',
        //   soNumber: item.soNumber ?? item.salesOrderNumber ?? '',
        //   stage: item.stage ?? item.status ?? 'N/A'
        // }));

        //Fixed For Status Bar Updating Colour Issue

  const mappedRows = rows.map((item: any, index: number) => {

  const soNumber =
    item.soNumber ??
    item.salesOrderNumber ??
    item.salesOrderNo ??
    '';

  const hasSoNumber =
    soNumber !== null &&
    soNumber !== undefined &&
    String(soNumber).trim() !== '' &&
    String(soNumber).trim().toLowerCase() !== 'n/a' &&
    String(soNumber).trim() !== '0';

  const stage = hasSoNumber
    ? 'Completed'
    : (
        item.stage ??
        item.status ??
        'N/A'
      );

  return {
    id: item.contractNoteId ?? item.id ?? item.cNoteId ?? index + 1,

    cNoteId:
      item.contractNoteId ??
      item.cNoteId ??
      item.id ??
      index + 1,

    quoteRefId:
      item.quoteReferenceId ??
      item.quoteRefId ??
      item.quoteId ??
      item.quoteReference ??
      'N/A',

    billing:
      item.billing ??
      item.billingToParty ??
      item.billingParty ??
      'N/A',

    discount:
      item.discount ??
      item.discountPercentage ??
      '0%',

    poNumber:
      item.poNumber ??
      item.poNo ??
      item.purchaseOrderNo ??
      'N/A',

    poDate:
      item.poDate ??
      item.dateOfPurchaseOrder ??
      'N/A',

    soNumber,

    stage
  };
});

        console.log('Contract Note Details loaded:', mappedRows);
        this.contractNotes = mappedRows;
      },
      error: (err) => {
        console.error('Failed to load contract note details:', err);
      }
    });
  }

  onContractNotePageChange(page: number): void {
    this.contractNoteCurrentPage = page;
    this.loadContractNoteDetails();
  }

  onContractNotePageSizeChange(size: number): void {
    this.contractNotePageSize = size;
    this.contractNoteCurrentPage = 1;
    this.loadContractNoteDetails();
  }

  /* ================= GET USERNAME FROM TOKEN ================= */
  private getUsernameFromToken(): string {
    const token = this.auth.getToken();
    const storedSub = localStorage.getItem('sub');
    
    if (storedSub) return storedSub; // Prefer 'sub' stored during login
    if (!token) return 'testsalesengg';
    
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.sub || payload.username || 'testsalesengg';
    } catch (e) {
      console.warn('Failed to parse token for username:', e);
      return 'testsalesengg';
    }
  }

  /* ================= LOAD ALL DROPDOWNS ================= */
  private loadDropdowns(): void {
    console.log('Loading dropdown data...');
    
    // 1. Source of Lead
    this.leadservice.getSources().subscribe({
      next: (data) => this.setFieldOptions('source', data, 'sourceName', 'sourceId'),
      error: (err) => console.error('Failed to load lead sources:', err)
    });

    // 2. Customer
    this.leadservice.getCustomers().subscribe({
      next: (data) => {
        this.customersData = data;
        this.setFieldOptions('customer', data, 'customerName', 'customerId');
        this.filteredCustomerOptions = this.leadFields.find(f => f.name === 'customer')?.options || [];
      },
      error: (err) => console.error('Failed to load customers:', err)
    });

    // 3. Rapport (Relationship)
    this.leadservice.getRelationships().subscribe({
      next: (data) => this.setFieldOptions('rapportWithCustomer', data, 'relationshipName', 'relationshipId'),
      error: (err) => console.error('Failed to load rapport:', err)
    });

    // Project Type
    this.leadservice.getProjectTypes().subscribe({
      next: (data) => this.setFieldOptions('projectType', data, 'name', 'projectTypeId'),
      error: (err) => console.error('Failed to load project types:', err)
    });

    // 4. Site Readiness
    this.leadservice.getSiteReadiness().subscribe({
      next: (data) => this.setFieldOptions('siteReadiness', data, 'siteReadinessName', 'siteReadinessID'),
      error: (err) => console.error('Failed to load site readiness:', err)
    });

    // 5. Distributors
    this.leadservice.getDistributors().subscribe({
      next: (data) => this.setFieldOptions('distributor', data, 'distributorName', 'userId'),
      error: (err) => console.error('Failed to load distributors:', err)
    });

    // 6. Contact Persons
    this.leadservice.getContacts().subscribe({
      next: (data) => {
        this.contactPersonsData = data;
        
        let filteredContacts = data;
        if (this.leadForm.customer) {
          filteredContacts = data.filter((c: any) => 
            (c.customer && (c.customer.customerId == this.leadForm.customer || c.customer.id == this.leadForm.customer)) || 
            c.customerId == this.leadForm.customer
          );
        }
        
        this.updateContactOptions('contact1', filteredContacts);
        this.updateContactOptions('contact2', filteredContacts);
      },
      error: (err) => console.error('Failed to load contacts:', err)
    });

    // 7. Campaigns (Silent load for background default)
    this.leadservice.getCampaigns().subscribe({
      next: (data) => this.setFieldOptions('campaign', data, 'campaignName', 'campaignId'),
      error: (err) => console.warn('Failed to load campaigns:', err)
    });
  }

  private loadLeadData(id: number): void {
    this.leadservice.getLeadById(id).subscribe({
      next: (res: any) => {
        const data = res.data || res;
        console.log('Loaded Lead Data:', data);
        this.originalLeadData = data;

        const rawStatus = Number(
          data.status !== undefined
            ? data.status
            : (data.leadStatus !== undefined ? data.leadStatus : 0)
        );

        // Auto-detect closed/dropped leads (21: Dropped, 22: Closed) and force read-only
        if (rawStatus === 21 || rawStatus === 22) {
          this.isReadOnly = true;
          this.breadcrumbs = [
            { label: 'Home', route: this.getHomeRoute() },
            { label: 'Closed Leads', route: '/salesmanager/closed-leads' },
            { label: 'Lead ID - ' + this.leadId }
          ];
        } else if (!this.route.snapshot.queryParams['readOnly']) {
          this.isReadOnly = false;
          this.breadcrumbs = [
            { label: 'Home', route: this.getHomeRoute() },
            { label: 'Open Leads', route: '/openleads' },
            { label: 'Lead ID - ' + this.leadId }
          ];
        }

        const getStr = (val: any) => (val !== null && val !== undefined && val !== '') ? val.toString() : '';

        this.rawLeadStatus = data.status !== undefined ? data.status : (data.leadStatus !== undefined ? data.leadStatus : 0);

        this.leadForm = {
          source: getStr(data.sourceId || data.source?.sourceId),
          campaign: getStr(data.campaignId || data.campaign?.campaignId),
          customer: getStr(data.customerId || data.customer?.customerId),
          rapportWithCustomer: getStr(data.relationshipId || data.relationship?.relationshipId),
          contact1: getStr(data.contactId || data.contact1?.contactId || data.contactPerson1Id),
          contact2: getStr(data.contact2Id || data.contact2?.contactId || data.contactPerson2Id),
          purchasePotentialRs: getStr(data.purchasePotential || data.leadPurchasePotential),
          purchasePotential: data.leadCmdLine3 || data.purchasePotentialRemarks || '',
          projectType: getStr(data.projectTypeId || data.projectType?.projectTypeId),
          siteReadiness: getStr(data.siteReadinessId || data.siteReadiness?.siteReadinessID),
          visitRequirement: data.visitRequirement === true ? 'Yes' : (data.leadVisitRequirement === 1 ? 'Yes' : 'No'),
          resourceRequirement: data.resourceRequirement === true ? 'Yes' : (data.leadResourceRequirement === 1 ? 'Yes' : 'No'),
          resourceRequiredDetails: data.resourceRequiredDetails || data.remarks4 || data.leadResourceRequiredDetails || '',
          distributor: getStr(data.distributorId || data.distributor?.userId),
          commentLine1: data.remarks1 || data.leadCmdLine1 || '',
          commentLine2: data.remarks2 || data.leadCmdLine2 || ''
        };
        
        // Filter contacts specifically for this loaded customer if contact data is already fetched
        const selectedCustomerId = data.customerId || data.customer?.customerId;
        if (this.contactPersonsData && this.contactPersonsData.length > 0 && selectedCustomerId) {
          const filteredContacts = this.contactPersonsData.filter((c: any) => 
            (c.customer && (c.customer.customerId == selectedCustomerId || c.customer.id == selectedCustomerId)) || 
            c.customerId == selectedCustomerId
          );
          this.updateContactOptions('contact1', filteredContacts);
          this.updateContactOptions('contact2', filteredContacts);
        }

        // Trigger field binding refresh
        this.leadFields = [...this.leadFields];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Failed to load lead details:', err)
    });
  }

  /* ================= GENERIC OPTION SETTER ================= */
  private setFieldOptions(fieldName: string, data: any[], labelKey: string, valueKey?: string): void {
    const field = this.leadFields.find(f => f.name === fieldName);
    if (!field) return;

    field.options = [
      ...data.map((item: any) => {
        if (typeof item === 'string') return { label: item, value: item };
        const label = item[labelKey] || item.name || 'Unknown';
        let value = (valueKey && item[valueKey]) || item.id || label;
        if (value !== null && value !== undefined) {
           value = value.toString();
        }
        return { label, value };
      })
    ];
    console.log(`Dropdown Options for field '${fieldName}':`, field.options);
    this.leadFields = [...this.leadFields];
    this.cdr.detectChanges();
  }

  /* ================= CONTACT SPECIFIC UPDATER ================= */
  private updateContactOptions(fieldName: string, data: any[]): void {
    const field = this.leadFields.find(f => f.name === fieldName);
    if (field) {
      const uniqueContactsMap = new Map<string | number, any>();
      (data || []).forEach((c: any) => {
        const id = c.contactId || c.id;
        if (id && !uniqueContactsMap.has(id)) {
          uniqueContactsMap.set(id, c);
        }
      });
      const uniqueList = Array.from(uniqueContactsMap.values());

      field.options = [
        ...uniqueList.map((c: any) => ({
          label: `${c.contactFirstName || ''} ${c.contactLastName || ''}`.trim() || c.name || 'Unknown',
          value: c.contactId || c.id
        }))
      ];
      this.leadFields = [...this.leadFields];
    }
  }

  /* ================= DYNAMIC SOURCE FIELD VISIBILITY ================= */
  getSourceType(): 'campaign' | 'referral' | 'other' {
    const sourceField = this.leadFields.find(f => f.name === 'source');
    if (!sourceField || !this.leadForm.source) return 'other';

    const selectedOption = sourceField.options?.find(opt => String(opt.value) === String(this.leadForm.source));
    const label = selectedOption ? selectedOption.label.toLowerCase() : '';

    if (label.includes('campaign') || label.includes('marketing')) {
      return 'campaign';
    } else if (label.includes('referral')) {
      return 'referral';
    }
    return 'other';
  }

  shouldShowField(fieldName: string): boolean {
    const sourceType = this.getSourceType();
    if (fieldName === 'campaign') {
      return sourceType === 'campaign';
    }
    if (fieldName === 'referralName') {
      return sourceType === 'referral';
    }
    if (fieldName === 'resourceRequiredDetails') {
      return this.leadForm.resourceRequirement === 'Yes';
    }
    return true;
  }

  /* ================= HANDLE FIELD CHANGES ================= */
  onFieldChange(event: {name: string, value: any}): void {
    // Clear error on change
    delete this.errors[event.name];

    if (event.name === 'resourceRequirement') {
      if (event.value !== 'Yes') {
        this.leadForm.resourceRequiredDetails = '';
        delete this.errors['resourceRequiredDetails'];
      }
    }

    if (event.name === 'source') {
      const sourceType = this.getSourceType();
      if (sourceType !== 'campaign') {
        this.leadForm.campaign = '';
        delete this.errors['campaign'];
      }
      if (sourceType !== 'referral') {
        this.leadForm.referralName = '';
        delete this.errors['referralName'];
      }
    }

    if (event.name === 'customer') {
      this.showInstallationBaseDetailsModal = false;
      this.installationBaseDetails = [];

      // Filter contacts based on selected customer
      const selectedCustomerId = event.value;
      let filteredContacts = this.contactPersonsData || [];
      if (selectedCustomerId) {
        filteredContacts = filteredContacts.filter((c: any) => 
          (c.customer && (c.customer.customerId == selectedCustomerId || c.customer.id == selectedCustomerId)) || 
          c.customerId == selectedCustomerId
        );
      }
      this.updateContactOptions('contact1', filteredContacts);
      this.updateContactOptions('contact2', filteredContacts);

      // Reset selected contacts since the list changed
      this.leadForm.contact1 = '';
      this.leadForm.contact2 = '';
    }
  }

  /* ================= CUSTOMER DROPDOWN LOGIC ================= */
  toggleCustomerDropdown(event: Event): void {
    event.stopPropagation();
    this.openCustomerDropdown = !this.openCustomerDropdown;
    this.openContact1Dropdown = false;
    this.openContact2Dropdown = false;
    if (this.openCustomerDropdown) {
      this.customerSearchTerm = '';
      this.filteredCustomerOptions = this.leadFields.find(f => f.name === 'customer')?.options || [];
    }
  }

  filterCustomerOptions(event: any): void {
    const term = (event.target.value || '').toLowerCase();
    this.customerSearchTerm = term;
    const baseOptions = this.leadFields.find(f => f.name === 'customer')?.options || [];
    
    if (term.length >= 1) {
      this.filteredCustomerOptions = baseOptions.filter((opt: any) =>
        (opt.label || '').toLowerCase().includes(term)
      );
    } else {
      this.filteredCustomerOptions = baseOptions;
    }
  }

  selectCustomerOption(value: any): void {
    this.leadForm.customer = value;
    this.openCustomerDropdown = false;
    this.onFieldChange({ name: 'customer', value: value });
  }

  getCustomerLabel(value: any): string {
    if (!value) return '';
    const field = this.leadFields.find(f => f.name === 'customer');
    const opt = field?.options?.find(o => o.value == value);
    return opt ? opt.label : '';
  }

  /* ================= CONTACT1 DROPDOWN LOGIC ================= */
  toggleContact1Dropdown(event: Event): void {
    event.stopPropagation();
    this.openContact1Dropdown = !this.openContact1Dropdown;
    this.openCustomerDropdown = false;
    this.openContact2Dropdown = false;
    if (this.openContact1Dropdown) {
      this.contact1SearchTerm = '';
      this.filteredContact1Options = this.leadFields.find(f => f.name === 'contact1')?.options || [];
    }
  }

  filterContact1Options(event: any): void {
    const term = (event.target.value || '').toLowerCase();
    this.contact1SearchTerm = term;
    const baseOptions = this.leadFields.find(f => f.name === 'contact1')?.options || [];
    
    if (term.length >= 1) {
      this.filteredContact1Options = baseOptions.filter((opt: any) =>
        (opt.label || '').toLowerCase().includes(term)
      );
    } else {
      this.filteredContact1Options = baseOptions;
    }
  }

  selectContact1Option(value: any): void {
    this.leadForm.contact1 = value;
    this.openContact1Dropdown = false;
    this.onFieldChange({ name: 'contact1', value: value });
  }

  getContact1Label(value: any): string {
    if (!value) return '';
    const field = this.leadFields.find(f => f.name === 'contact1');
    const opt = field?.options?.find(o => o.value == value);
    return opt ? opt.label : '';
  }

  /* ================= CONTACT2 DROPDOWN LOGIC ================= */
  toggleContact2Dropdown(event: Event): void {
    event.stopPropagation();
    this.openContact2Dropdown = !this.openContact2Dropdown;
    this.openCustomerDropdown = false;
    this.openContact1Dropdown = false;
    if (this.openContact2Dropdown) {
      this.contact2SearchTerm = '';
      this.filteredContact2Options = this.leadFields.find(f => f.name === 'contact2')?.options || [];
    }
  }

  filterContact2Options(event: any): void {
    const term = (event.target.value || '').toLowerCase();
    this.contact2SearchTerm = term;
    const baseOptions = this.leadFields.find(f => f.name === 'contact2')?.options || [];
    
    if (term.length >= 1) {
      this.filteredContact2Options = baseOptions.filter((opt: any) =>
        (opt.label || '').toLowerCase().includes(term)
      );
    } else {
      this.filteredContact2Options = baseOptions;
    }
  }

  selectContact2Option(value: any): void {
    this.leadForm.contact2 = value;
    this.openContact2Dropdown = false;
    this.onFieldChange({ name: 'contact2', value: value });
  }

  getContact2Label(value: any): string {
    if (!value) return '';
    const field = this.leadFields.find(f => f.name === 'contact2');
    const opt = field?.options?.find(o => o.value == value);
    return opt ? opt.label : '';
  }

  // Close dropdown when clicking outside
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    this.openCustomerDropdown = false;
    this.openContact1Dropdown = false;
    this.openContact2Dropdown = false;
    this.openQuoteDropdown = null;
    
    if (!(event.target as HTMLElement).closest('.custom-dropdown-container')) {
      this.openOppDropdown = null;
    }
  }

  /* ================= QUOTE SEARCHABLE DROPDOWN ================= */
  openQuoteDropdown: string | null = null;
  quoteDealerSearchQuery: string = '';
  quoteCompanySearchQuery: string = '';

  toggleQuoteDropdown(dropdownName: string, event: MouseEvent): void {
    event.stopPropagation();
    if (this.openQuoteDropdown === dropdownName) {
      this.openQuoteDropdown = null;
    } else {
      this.openQuoteDropdown = dropdownName;
      if (dropdownName === 'dealer') this.quoteDealerSearchQuery = '';
      if (dropdownName === 'company') this.quoteCompanySearchQuery = '';
    }
  }

  getFilteredQuoteDealers(): any[] {
    if (!this.quoteDealerSearchQuery.trim()) return this.quoteDealerOptions;
    const q = this.quoteDealerSearchQuery.toLowerCase().trim();
    return this.quoteDealerOptions.filter((d: any) => d.name && d.name.toLowerCase().includes(q));
  }

  getFilteredQuoteCompanies(): any[] {
    if (!this.quoteCompanySearchQuery.trim()) return this.quoteCompanyOptions;
    const q = this.quoteCompanySearchQuery.toLowerCase().trim();
    return this.quoteCompanyOptions.filter((c: any) => c.name && c.name.toLowerCase().includes(q));
  }

  getQuoteDealerLabel(): string {
    if (!this.quoteForm.dealerId) return 'Select Dealer';
    const found = this.quoteDealerOptions.find((d: any) => d.id == this.quoteForm.dealerId);
    return found ? found.name : 'Select Dealer';
  }

  getQuoteCompanyLabel(): string {
    if (!this.quoteForm.companyId) return 'Select Dealer';
    const found = this.quoteCompanyOptions.find((c: any) => c.id == this.quoteForm.companyId);
    return found ? found.name : 'Select Dealer';
  }

  selectQuoteDealer(dealerId: any): void {
    this.quoteForm.dealerId = dealerId;
    this.openQuoteDropdown = null;
  }

  selectQuoteCompany(companyId: any): void {
    this.quoteForm.companyId = companyId;
    this.openQuoteDropdown = null;
  }

  toggleOppDropdown(key: string, event: Event) {
    event.stopPropagation();
    if (this.openOppDropdown === key) {
      this.openOppDropdown = null;
    } else {
      this.openOppDropdown = key;
    }
  }

  getOppFilteredOptions(field: any): any[] {
    const query = (this.oppSearchQueries[field.name] || '').toLowerCase();
    if (!query) return field.options;
    return field.options.filter((opt: any) => 
      (opt.label || '').toLowerCase().includes(query)
    );
  }

  selectOppOption(field: any, opt: any) {
    if (field.isMultiSelect) {
      if (!Array.isArray(this.oppModel[field.name])) {
        this.oppModel[field.name] = this.oppModel[field.name] ? [this.oppModel[field.name]] : [];
      }
      const arr: any[] = this.oppModel[field.name];
      const valStr = String(opt.value);
      const idx = arr.findIndex((v: any) => String(v) === valStr);
      if (idx > -1) {
        arr.splice(idx, 1);
      } else {
        arr.push(opt.value);
      }
      this.onOppFieldChange({ name: field.name, value: [...arr] });
    } else {
      this.oppModel[field.name] = opt.value;
      this.openOppDropdown = null;
      this.oppSearchQueries[field.name] = ''; // clear search after selection
      this.onOppFieldChange({ name: field.name, value: opt.value });
    }
  }

  isOppOptionSelected(field: any, opt: any): boolean {
    const val = this.oppModel[field.name];
    if (val === null || val === undefined || val === '') return false;
    if (field.isMultiSelect) {
      if (Array.isArray(val)) {
        return val.some((v: any) => String(v) === String(opt.value));
      }
      return String(val) === String(opt.value);
    }
    return String(val) === String(opt.value);
  }

  getOppSelectedLabel(field: any): string {
    const value = this.oppModel[field.name];
    if (field.isMultiSelect) {
      if (!value || (Array.isArray(value) && value.length === 0)) return '-- Select --';
      const arr = Array.isArray(value) ? value : [value];
      const labels = arr.map((v: any) => {
        const opt = field.options.find((o: any) => String(o.value) === String(v));
        return opt ? opt.label : null;
      }).filter(Boolean);
      return labels.length > 0 ? labels.join(', ') : '-- Select --';
    }
    if (value === null || value === undefined || value === '') return '-- Select --';
    const opt = field.options.find((o: any) => String(o.value) === String(value));
    return opt ? opt.label : '-- Select --';
  }

  /* ================= VALIDATION ================= */
  validateField(field: any): string | null {
    if (!this.shouldShowField(field.name)) {
      return null;
    }
    const value = this.leadForm[field.name];
    if (field.required && (value === null || value === undefined || value === '')) {
      return `${field.label} is required`;
    }
    return null;
  }

  onSubmit(formData: any) {
    console.log('========== LEAD FORM SUBMITTED ==========');
    
    this.errors = {};
    let hasErrors = false;

    // Validate all fields
    this.leadFields.forEach(field => {
      const err = this.validateField(field);
      if (err) {
        this.errors[field.name] = err;
        hasErrors = true;
      }
    });

    if (!this.isEditMode && this.isReportingUser() && this.assignType === 'others') {
      if (!this.selectedAssignUserId) {
        this.errors['assignUserId'] = 'Assign To is required when assigning to others';
        hasErrors = true;
      }
    }

    if (hasErrors) {
      return;
    }

    // Help function to get label from value in leadFields
    const getLabel = (fieldName: string, value: any) => {
      // For commented out fields like 'campaign', we need a way to find a default
      const field = this.leadFields.find(f => f.name === fieldName);
      if (field && field.options && field.options.length > 0) {
        // If not selected but options exist, use first non-empty option
        if (!value || value === '') {
           const firstRealOption = field.options.find(o => o.value !== '');
           return firstRealOption ? firstRealOption.label : '';
        }
        const option = field.options.find(o => o.value == value);
        return option ? option.label : value;
      }
      return value || '';
    };

    // Helper for contact first name
    const getContactFirstName = (contactId: any) => {
      const contact = this.contactPersonsData.find(c => (c.contactId || c.id) == contactId);
      return contact ? contact.contactFirstName : '';
    };

    // Helper for customer name
    const getCustomerName = (customerId: any) => {
      const customer = this.leadFields.find(f => f.name === 'customer')?.options?.find(o => o.value == customerId);
      return customer ? customer.label : '';
    };

    const toNullIfEmpty = (val: any) => (val === '' || val === null || val === undefined) ? null : val;
    const extractId = (val: any) => {
      if (!val || val === '0' || val === 0) return null;
      if (typeof val === 'object') return val.campaignId || val.contactId || val.id || val.value || val.contact_id || val.sourceId || val.locationId || val.categoryId || null;
      return val;
    };

    const isAssigningOthers = !this.isEditMode && this.isReportingUser() && this.assignType === 'others';

    const payload: any = {
      sourceId: toNullIfEmpty(formData.source) ? Number(extractId(formData.source)) : null,
      customerId: toNullIfEmpty(formData.customer) ? Number(extractId(formData.customer)) : null,
      relationshipId: toNullIfEmpty(formData.rapportWithCustomer) ? Number(extractId(formData.rapportWithCustomer)) : null,
      contactId: toNullIfEmpty(formData.contact1) ? Number(extractId(formData.contact1)) : null,
      contact2Id: toNullIfEmpty(formData.contact2) ? Number(extractId(formData.contact2)) : null,
      purchasePotential: formData.purchasePotentialRs ? Number(formData.purchasePotentialRs) : 0,
      projectTypeId: toNullIfEmpty(formData.projectType) ? Number(extractId(formData.projectType)) : null,
      siteReadinessId: toNullIfEmpty(formData.siteReadiness) ? Number(extractId(formData.siteReadiness)) : null,
      siteLocationId: toNullIfEmpty(formData.siteLocation) ? Number(extractId(formData.siteLocation)) : null,
      visitRequirement: formData.visitRequirement === 'Yes',
      resourceRequirement: formData.resourceRequirement === 'Yes',
      resourceRequiredDetails: formData.resourceRequirement === 'Yes' ? (formData.resourceRequiredDetails || '') : '',
      remarks4: formData.resourceRequirement === 'Yes' ? (formData.resourceRequiredDetails || '') : '',
      distributorId: toNullIfEmpty(formData.distributor) ? Number(extractId(formData.distributor)) : null,
      campaignId: toNullIfEmpty(formData.campaign) ? Number(extractId(formData.campaign)) : null,
      remarks1: formData.commentLine1 || '',
      remarks2: formData.commentLine2 || '',
      assignToOthers: isAssigningOthers,
      assignUserId: isAssigningOthers && this.selectedAssignUserId ? Number(this.selectedAssignUserId) : null,
      roleType: this.isReportingUser() ? 1 : 0,
      locationId: null
    };

    console.log('📦 FINAL PAYLOAD:', payload);

    if (this.isEditMode && this.leadId) {
      this.leadservice.updateLead(this.leadId, payload).subscribe({
        next: (response) => {
          this.toastService.success('Lead updated successfully!');
          this.router.navigate(['/openleads']);
        },
        error: (err) => {
          console.error('Lead update failed:', err);
          const errorMsg = err.error?.message || err.message || 'Unknown error';
          this.toastService.error('Failed to update lead: ' + errorMsg);
        }
      });
    } else {
      this.leadservice.createLead(payload).subscribe({
        next: (response) => {
          this.toastService.success('Lead created successfully!');
          this.router.navigate(['/openleads']);
        },
        error: (err) => {
          console.error('Lead creation failed:', err);
          const errorMsg = err.error?.message || err.message || err.statusText || 'Unknown error';
          this.toastService.error('Failed to create lead: ' + errorMsg);
        }
      });
    }
  }

  onCancel() {
    this.router.navigate(['/sales-manager-dashboard']);
  }

  /* ================= TABS & ACTIONS ================= */
  switchTab(tab: string): void {
    if (tab === 'Opportunities') {
      if (!this.leadId) {
        this.toastService.warning('Please save the Lead Details first before adding Opportunities.');
        return;
      }
      if (!this.originalLeadData) {
        this.toastService.warning('Lead details are still loading... Please wait a moment.');
        return;
      }
      const status = (this.originalLeadData as any).leadStatus ?? (this.originalLeadData as any).status ?? 0;
      if (false) {
        this.toastService.warning('Lead is not yet approved by CIS. You cannot add Opportunities yet.');
        return;
      }
    } else if (tab === 'Quote') {
      if (this.leadId && (!this.opportunities || this.opportunities.length === 0)) {
        this.leadservice.getOpportunitiesByLeadId(this.leadId).subscribe({
          next: (res: any) => {
            const rawList = res?.data || res?.content || (Array.isArray(res) ? res : []);
            this.opportunities = rawList.map((opp: any) => ({
              ...opp,
              id: opp.id || opp.opportunityId,
              productAndCategory: opp.productAndCategory || opp.productName || opp.product || 'N/A',
              category: opp.category || 'Warm',
              qty: opp.qty || opp.requiredQuantity || 1
            }));
            if (!this.opportunities || this.opportunities.length === 0) {
              this.toastService.warning('Please add at least one Opportunity before proceeding to Quote.');
            } else {
              this.activeTab = 'Quote';
              this.loadQuotes();
            }
          },
          error: () => {
            this.toastService.warning('Please add at least one Opportunity before proceeding to Quote.');
          }
        });
        return;
      } else if (!this.opportunities || this.opportunities.length === 0) {
        this.toastService.warning('Please add at least one Opportunity before proceeding to Quote.');
        return;
      }
    } else if (tab === 'Contract Note') {
      if (this.leadId && (!this.quotes || this.quotes.length === 0)) {
        this.leadservice.getQuotesByLead(this.leadId).subscribe({
          next: (data: any) => {
            this.quotes = data || [];
            if (!this.quotes || this.quotes.length === 0) {
              this.toastService.warning('Please add at least one Quote before proceeding to Contract Note.');
            } else {
              this.activeTab = 'Contract Note';
              this.loadContractNoteDetails();
            }
          },
          error: () => {
            this.toastService.warning('Please add at least one Quote before proceeding to Contract Note.');
          }
        });
        return;
      } else if (!this.quotes || this.quotes.length === 0) {
        this.toastService.warning('Please add at least one Quote before proceeding to Contract Note.');
        return;
      }
    }

    this.activeTab = tab;
    if (tab === 'Opportunities' && this.leadId) {
      this.fetchOpportunities(this.leadId!);
      this.loadOppDropdowns();
    }
    if (tab === 'Quote' && this.leadId) {
      this.loadQuotes();
    }
    if (tab === 'Contract Note' && this.leadId) {
      this.loadContractNoteDetails();
    }
  }

  fetchOpportunities(id: number): void {
    this.leadservice.getOpportunitiesByLeadId(id).subscribe({
      next: (res: any) => {
        console.log('Fetched Opportunities raw response:', res);
        const rawList = res?.data || res?.content || (Array.isArray(res) ? res : []);
        this.opportunities = rawList.map((opp: any) => {
          const statusNum = Number(opp.status);
          const stageStr = String(opp.stage || opp.statusName || '').toLowerCase();
          const showDemo = statusNum === 1 || statusNum === 3 || statusNum === 4 || statusNum === 5 || stageStr.includes('demo') || stageStr.includes('need') || stageStr.includes('value');
          return {
            ...opp,
            id: opp.id || opp.opportunityId,
            productAndCategory: opp.productAndCategory || opp.productName || opp.product || 'N/A',
            qty: opp.qty !== undefined ? opp.qty : (opp.requiredQuantity || opp.quantity || 0),
            stage: opp.stage || opp.statusName || ('Stage ' + opp.status),
            category: opp.category || 'Warm',
            probability: typeof opp.probability === 'number' ? opp.probability : (parseFloat(opp.probability) || 40),
            probabilityDisplay: (typeof opp.probability === 'number' ? opp.probability : (parseFloat(opp.probability) || 40)) + '%',
            showDemoButton: showDemo
          };
        });
        console.log('Processed Opportunities rows:', this.opportunities);
      },
      error: (err) => console.error('Failed to fetch opportunities:', err)
    });
  }

  onPlanDemoFromOpp(row: any): void {
    const oppId = row.id || row.opportunityId;
    this.router.navigate(['/planDemo/Add'], {
      queryParams: {
        leadId: this.leadId,
        opportunityId: oppId
      }
    });
  }

  onEditOpp(row: any): void {
    console.log("Edit Opportunity clicked, row:", row);
    const oppId = row.id || row.Id || row.opportunityId || row.OpportunityId;
    if (!oppId) {
      alert("Invalid opportunity ID");
      return;
    }

    this.leadservice.getOpportunityById(oppId).subscribe({
      next: (fullOpp: any) => {
        console.log("Fetched full Opportunity data:", fullOpp);
        this.isEditOppMode = true;
        this.editOppId = oppId;

        // Fetch quote-sensitive status options for this specific opportunity
        this.leadservice.getStatus(oppId).subscribe((statusData: any) => {
          const field = this.oppFields.find(f => f.name === 'status');
          if (field && statusData) {
            field.options = statusData.map((d: any) => {
              const rawName = d.oppName || d.OppName || 'Status';
              const weight = d.oppWeight != null ? ` (${d.oppWeight}%)` : '';
              return { label: rawName + weight, value: d.oppStatusId || d.OppStatusId, oppName: rawName };
            });
          }
        });
        
          // Map the full API data back to oppModel
          const extractId = (val: any) => {
            if (!val || val === '0' || val === 0) return '';
            if (typeof val === 'object') return val.contactId || val.id || val.value || val.contact_id || val.fundSourceID || val.fundSourceId || val.relationshipId || val.categoryId || val.groupId || val.productId || val.oppStatusId || val.stageId || '';
            return val;
          };

          const formatDate = (dateVal: any) => {
            if (!dateVal) return '';
            if (typeof dateVal === 'string') return dateVal;
            if (Array.isArray(dateVal) && dateVal.length >= 3) {
              const pad = (n: number) => n < 10 ? '0'+n : n;
              return `${dateVal[0]}-${pad(dateVal[1])}-${pad(dateVal[2])}`;
            }
            try { return new Date(dateVal).toISOString().split('T')[0]; } catch(e) { return ''; }
          };

        const oppProd = fullOpp.opportunityProducts && fullOpp.opportunityProducts.length > 0 ? fullOpp.opportunityProducts[0].product : null;

        this.oppModel = {
          productCategoryId: extractId(fullOpp.productCategoryId || fullOpp.ProductCategoryId || fullOpp.categoryId || fullOpp.CategoryId || (oppProd && oppProd.group ? oppProd.group.productCategoryId : null)),
          productGroupId: extractId(fullOpp.productGroupId || fullOpp.ProductGroupId || fullOpp.groupId || fullOpp.GroupId || (oppProd && oppProd.group ? oppProd.group.groupId : null)),
          productId: extractId(fullOpp.productId || fullOpp.ProductId || (oppProd ? oppProd.productId || oppProd : null)),
          quantity: fullOpp.requiredQuantity || fullOpp.oppRequiredQuantity || fullOpp.OppRequiredQuantity || fullOpp.qty || fullOpp.quantity || null,
          fundSourceId: extractId(fullOpp.fundSource || fullOpp.oppFundSourceId || fullOpp.OppFundSourceId || fullOpp.fundSourceId || fullOpp.FundSourceId),
          relationshipId: extractId(fullOpp.relationship || fullOpp.oppRelationshipId || fullOpp.OppRelationshipId || fullOpp.relationshipId || fullOpp.RelationshipId),
          expectedOrderConclusion: formatDate(fullOpp.expectedOrderConclusion || fullOpp.oppExpectedOrderConclusion),
          status: extractId(fullOpp.status || fullOpp.oppStatus || fullOpp.OppStatus || fullOpp.Status),
          expectedInvoicingDate: formatDate(fullOpp.expectedInvoicingDate || fullOpp.oppExpectedInvoicingDate),
          decisionMaker1: extractId(fullOpp.oppDecisionMaker1 || fullOpp.oppDecisionMaker1Id || fullOpp.decisionMaker1Id || fullOpp.DecisionMaker1Id || fullOpp.OppDecisionMaker1 || fullOpp.decisionMaker1 || fullOpp.DecisionMaker1 || fullOpp.contact1),
          decisionMaker2: extractId(fullOpp.oppDecisionMaker2 || fullOpp.oppDecisionMaker2Id || fullOpp.decisionMaker2Id || fullOpp.DecisionMaker2Id || fullOpp.OppDecisionMaker2 || fullOpp.decisionMaker2 || fullOpp.DecisionMaker2 || fullOpp.contact2),
          decisionMaker3: extractId(fullOpp.oppDecisionMaker3 || fullOpp.oppDecisionMaker3Id || fullOpp.decisionMaker3Id || fullOpp.DecisionMaker3Id || fullOpp.OppDecisionMaker3 || fullOpp.decisionMaker3 || fullOpp.DecisionMaker3 || fullOpp.contact3),
          decisionMaker4: extractId(fullOpp.oppDecisionMaker4 || fullOpp.oppDecisionMaker4Id || fullOpp.decisionMaker4Id || fullOpp.DecisionMaker4Id || fullOpp.OppDecisionMaker4 || fullOpp.decisionMaker4 || fullOpp.DecisionMaker4 || fullOpp.contact4),
          decisionMaker5: extractId(fullOpp.oppDecisionMaker5 || fullOpp.oppDecisionMaker5Id || fullOpp.decisionMaker5Id || fullOpp.DecisionMaker5Id || fullOpp.OppDecisionMaker5 || fullOpp.decisionMaker5 || fullOpp.DecisionMaker5 || fullOpp.contact5),
          competitors: (() => {
            if (fullOpp.competitors && Array.isArray(fullOpp.competitors) && fullOpp.competitors.length > 0) {
              return fullOpp.competitors.map((c: any) => c.competitorId || c.id).filter(Boolean);
            }
            if (fullOpp.competitorIds && Array.isArray(fullOpp.competitorIds) && fullOpp.competitorIds.length > 0) {
              return fullOpp.competitorIds;
            }
            if (fullOpp.remarks1 && !isNaN(Number(fullOpp.remarks1))) {
              return [Number(fullOpp.remarks1)];
            }
            return [];
          })(),
          lostReasonId: extractId(fullOpp.oppLostReason || fullOpp.opprLostId || fullOpp.lostReasonId || ''),
          lostCompetitorId: extractId(fullOpp.lostCompetitor || fullOpp.lostCompetitorId || ''),
          model: fullOpp.model || '',
          remarks2: fullOpp.remarks2 || ''
        };

        if (this.oppModel.productCategoryId) {
          this.leadservice.getSegmentsByCategory(this.oppModel.productCategoryId).subscribe((data: any) => {
            const field = this.oppFields.find(f => f.name === 'productGroupId');
            if (field) field.options = data.map((d: any) => ({ label: d.groupName || d.GroupName, value: d.groupId || d.GroupId }));
          });
        }
        if (this.oppModel.productGroupId) {
          this.leadservice.getProductsBySegment(this.oppModel.productGroupId).subscribe((data: any) => {
            const field = this.oppFields.find(f => f.name === 'productId');
            if (field) field.options = data.map((d: any) => ({ label: d.productName || d.ProductName || 'Unnamed Product', value: d.productId || d.ProductId }));
          });
        }

        this.showOppModal = true;
      },
      error: (err) => {
        console.error("Failed to fetch opportunity details:", err);
        this.toastService.error("Failed to fetch full opportunity details.");
      }
    });
  }

  onViewOpp(row: any): void {
    console.log("View Opportunity:", row);
  }

  /* ================= OPPORTUNITY MODAL LOGIC ================= */
  loadOppDropdowns(): void {
    // Decision Makers (Contacts for this customer/lead only)
    const selectedCustomerId = this.leadForm.customer || (this.originalLeadData ? ((this.originalLeadData as any).customerId || (this.originalLeadData as any).customer?.customerId) : null);

    this.leadservice.getContacts().subscribe({
      next: (data: any[]) => {
        let contactsList = data || [];
        if (selectedCustomerId) {
          const matched = contactsList.filter((c: any) => 
            (c.customer && (c.customer.customerId == selectedCustomerId || c.customer.id == selectedCustomerId)) || 
            c.customerId == selectedCustomerId ||
            c.customer_id == selectedCustomerId
          );
          if (matched && matched.length > 0) {
            contactsList = matched;
          }
        }

        const dmFields = ['decisionMaker1', 'decisionMaker2', 'decisionMaker3', 'decisionMaker4', 'decisionMaker5'];
        dmFields.forEach(fieldName => {
          const field = this.oppFields.find(f => f.name === fieldName);
          if (field) {
            field.options = contactsList.map(c => ({
              label: `${c.contactFirstName || c.first_name || ''} ${c.contactLastName || c.last_name || ''}`.trim() || c.name || c.contactSalutation || 'Unknown',
              value: c.contactId || c.contact_id || c.id || c.ContactId
            }));
          }
        });
        // Force Angular to detect changes to oppFields array reference
        this.oppFields = [...this.oppFields];
      },
      error: (err) => console.error("Failed to fetch decision makers:", err)
    });

    // Product Category
    this.leadservice.getCategories().subscribe((data: any) => {
      const field = this.oppFields.find(f => f.name === 'productCategoryId');
      if (field) field.options = data.map((d: any) => ({ label: d.categoryName || d.CategoryName, value: d.categoryId || d.CategoryId }));
    });

    // Funding Source
    this.leadservice.getFunds().subscribe((data: any) => {
      const field = this.oppFields.find(f => f.name === 'fundSourceId');
      if (field) field.options = data.map((d: any) => ({ label: d.fundSourceName || d.FundSourceName, value: d.fundSourceID || d.FundSourceID }));
    });

    // Relationship
    this.leadservice.getRelationships().subscribe((data: any) => {
      const field = this.oppFields.find(f => f.name === 'relationshipId');
      if (field) field.options = data.map((d: any) => ({ label: d.relationshipName || d.RelationshipName, value: d.relationshipId || d.RelationshipId }));
    });

    // Status
    this.leadservice.getStatus().subscribe((data: any) => {
      const field = this.oppFields.find(f => f.name === 'status');
      if (field) {
        field.options = data.map((d: any) => {
          const rawName = d.oppName || d.OppName || 'Status';
          const weight = d.oppWeight != null ? ` (${d.oppWeight}%)` : '';
          return { label: rawName + weight, value: d.oppStatusId || d.OppStatusId, oppName: rawName };
        });
      }
    });

    // Competitors
    this.leadservice.getCompetitors().subscribe({
      next: (data: any[]) => {
        const field = this.oppFields.find(f => f.name === 'competitors');
        if (field && data) {
          field.options = data.map((c: any) => ({
            label: c.competitorName || c.name || 'Unknown',
            value: c.competitorId || c.id
          }));
        }
        this.oppFields = [...this.oppFields];
      },
      error: (err) => console.error("Failed to fetch competitors:", err)
    });
  }

  onOppFieldChange(event: any): void {
    delete this.oppErrors[event.name];
    if (event.name === 'productCategoryId') {
      const categoryId = event.value;
      if (categoryId) {
        this.leadservice.getSegmentsByCategory(categoryId).subscribe((data: any) => {
          const field = this.oppFields.find(f => f.name === 'productGroupId');
          if (field) field.options = data.map((d: any) => ({ label: d.groupName || d.GroupName, value: d.groupId || d.GroupId }));
        });
      } else {
        const field = this.oppFields.find(f => f.name === 'productGroupId');
        if (field) field.options = [];
      }
      this.oppModel.productGroupId = '';
      this.oppModel.productId = '';
      const prodField = this.oppFields.find(f => f.name === 'productId');
      if (prodField) prodField.options = [];
    }

    if (event.name === 'productGroupId') {
      const segmentId = event.value;
      if (segmentId) {
        this.leadservice.getProductsBySegment(segmentId).subscribe((data: any) => {
          const field = this.oppFields.find(f => f.name === 'productId');
          if (field) field.options = data.map((d: any) => ({ label: d.productName || d.ProductName || 'Unnamed Product', value: d.productId || d.ProductId }));
        });
      } else {
        const field = this.oppFields.find(f => f.name === 'productId');
        if (field) field.options = [];
      }
      this.oppModel.productId = '';
    }

    if (event.name === 'status') {
      if (event.value == 7) { // Closed Lost
        // 1. Lost Reason
        this.leadservice.getLostReasons().subscribe((reasons: any) => {
          let reasonField = this.oppFields.find(f => f.name === 'lostReasonId');
          if (!reasonField) {
            this.oppFields.push({ name: 'lostReasonId', label: 'Lost Reason', type: 'select', options: [], required: true });
            reasonField = this.oppFields.find(f => f.name === 'lostReasonId');
          }
          if (reasonField && reasons) {
            reasonField.options = reasons.map((r: any) => ({ label: r.name, value: r.reasonId }));
          }
        });

        // 2. Lost Competitor
        this.leadservice.getCompetitors().subscribe((competitors: any) => {
          let compField = this.oppFields.find(f => f.name === 'lostCompetitorId');
          if (!compField) {
            this.oppFields.push({ name: 'lostCompetitorId', label: 'Lost Competitor', type: 'select', options: [], required: true });
            compField = this.oppFields.find(f => f.name === 'lostCompetitorId');
          }
          if (compField && competitors) {
            compField.options = competitors.map((c: any) => ({ label: c.competitorName || c.name || 'Unknown', value: c.competitorId || c.id }));
          }
        });

        // 3. Model
        let modelField = this.oppFields.find(f => f.name === 'model');
        if (!modelField) {
          this.oppFields.push({ name: 'model', label: 'Model', type: 'text', required: true });
        }
      } else {
        this.oppFields = this.oppFields.filter(f => f.name !== 'lostReasonId' && f.name !== 'lostCompetitorId' && f.name !== 'model' && f.name !== 'remarks2');
      }
    }
  }

  isEditOppMode: boolean = false;
  editOppId: number | null = null;

  onAddOpportunity(): void {
    this.isEditOppMode = false;
    this.editOppId = null;
    this.oppModel = {
      productCategoryId: '',
      decisionMaker1: '',
      productGroupId: '',
      decisionMaker2: '',
      productId: '',
      decisionMaker3: '',
      quantity: null,
      decisionMaker4: '',
      fundSourceId: '',
      decisionMaker5: '',
      relationshipId: '',
      status: '',
      expectedOrderConclusion: '',
      expectedInvoicingDate: '',
      competitors: '',
      lostReasonId: '',
      lostCompetitorId: '',
      model: '',
      remarks2: ''
    };
    this.oppFields = this.oppFields.filter(f => f.name !== 'lostReasonId' && f.name !== 'lostCompetitorId' && f.name !== 'model' && f.name !== 'remarks2');
    this.showOppModal = true;
  }

  closeOppModal(): void {
    this.showOppModal = false;
  }

  oppErrors: any = {};

  onSubmitOpp(formData: any): void {
    let isValid = true;
    this.oppErrors = {};
    let firstInvalidField: string | null = null;

    this.oppFields.forEach(field => {
      let val = this.oppModel[field.name];
      if (typeof val === 'string') val = val.trim();
      
      const isSelectEmpty = field.type === 'select' && (val === 0 || val === '0' || val === 'null' || val === 'undefined');
      
      if (field.required && (val === '' || val === null || val === undefined || isSelectEmpty)) {
        this.oppErrors[field.name] = `${field.label} is required`;
        isValid = false;
        if (!firstInvalidField) {
          firstInvalidField = field.name;
        }
      }
    });

    if (!isValid) {
      this.toastService.error("Please fill all required fields.");
      
      if (firstInvalidField) {
        setTimeout(() => {
          const element = document.getElementById(firstInvalidField!);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            if (element.tagName === 'INPUT' || element.tagName === 'SELECT' || element.tagName === 'TEXTAREA') {
              element.focus();
            }
          }
        }, 100);
      }
      return;
    }

    if (!this.leadId) {
      this.toastService.error("Lead ID is missing. Cannot add opportunity.");
      return;
    }

    const toNullIfEmpty = (val: any) => (val === '' || val === null || val === undefined) ? null : val;

    const statusField = this.oppFields.find(f => f.name === 'status');
    const selectedOpt = statusField?.options?.find((o: any) => o.value == this.oppModel.status);
    const oppStatusStr = selectedOpt ? (selectedOpt.oppName || selectedOpt.label.replace(/\s*\(\d+%\)/, '').trim()) : '';

    const payload = {
      leadId: this.leadId,
      productId: this.oppModel.productId ? Number(this.oppModel.productId) : null,
      status: toNullIfEmpty(this.oppModel.status) ? Number(toNullIfEmpty(this.oppModel.status)) : null,
      oppStatus: oppStatusStr,
      requiredQuantity: this.oppModel.quantity ? Number(this.oppModel.quantity) : null,
      fundSourceId: toNullIfEmpty(this.oppModel.fundSourceId) ? Number(toNullIfEmpty(this.oppModel.fundSourceId)) : null,
      fundingStatus: null,
      expectedOrderConclusion: this.oppModel.expectedOrderConclusion,
      expectedInvoicingDate: toNullIfEmpty(this.oppModel.expectedInvoicingDate),
      decisionMaker1: toNullIfEmpty(this.oppModel.decisionMaker1) ? Number(toNullIfEmpty(this.oppModel.decisionMaker1)) : null,
      decisionMaker2: toNullIfEmpty(this.oppModel.decisionMaker2) ? Number(toNullIfEmpty(this.oppModel.decisionMaker2)) : null,
      decisionMaker3: toNullIfEmpty(this.oppModel.decisionMaker3) ? Number(toNullIfEmpty(this.oppModel.decisionMaker3)) : null,
      decisionMaker4: toNullIfEmpty(this.oppModel.decisionMaker4) ? Number(toNullIfEmpty(this.oppModel.decisionMaker4)) : null,
      decisionMaker5: toNullIfEmpty(this.oppModel.decisionMaker5) ? Number(toNullIfEmpty(this.oppModel.decisionMaker5)) : null,
      relationshipId: toNullIfEmpty(this.oppModel.relationshipId) ? Number(toNullIfEmpty(this.oppModel.relationshipId)) : null,
      demoRequirement: false,
      technicallyCleared: false,
      stageId: null,
      competitorIds: (() => {
        const compVal = this.oppModel.competitors;
        if (!compVal) return [];
        if (Array.isArray(compVal)) return compVal.map(Number);
        return [Number(compVal)];
      })(),
      remarks1: null,
      remarks2: toNullIfEmpty(this.oppModel.remarks2),
      opprLostId: toNullIfEmpty(this.oppModel.lostReasonId) ? Number(toNullIfEmpty(this.oppModel.lostReasonId)) : null,
      lostCompetitorId: toNullIfEmpty(this.oppModel.lostCompetitorId) ? Number(toNullIfEmpty(this.oppModel.lostCompetitorId)) : null,
      model: toNullIfEmpty(this.oppModel.model)
    };

    console.log("?? SENDING OPPORTUNITY PAYLOAD TO BACKEND:", payload);

    if (this.isEditOppMode && this.editOppId) {
      this.leadservice.updateOpportunity(this.editOppId, payload).subscribe({
        next: (res) => {
          this.toastService.success('Opportunity updated successfully!');
          this.closeOppModal();
          this.fetchOpportunities(this.leadId!); // Refresh table
        },
        error: (err) => {
          console.error('Error updating opportunity:', err);
          const errorMessage = err.error ? (typeof err.error === 'string' ? err.error : err.error.message || JSON.stringify(err.error)) : 'Unknown error';
          this.toastService.error(`Failed to update Opportunity: ${errorMessage}`);
        }
      });
    } else {
      this.leadservice.createOpportunity(this.leadId, payload).subscribe({
        next: (res) => {
          this.toastService.success('Opportunity created successfully!');
          this.closeOppModal();
          this.fetchOpportunities(this.leadId!); // Refresh table
        },
        error: (err) => {
          console.error('Error saving opportunity:', err);
          const errorMessage = err.error ? (typeof err.error === 'string' ? err.error : err.error.message || JSON.stringify(err.error)) : 'Unknown error';
          this.toastService.error(`Failed to save Opportunity: ${errorMessage}`);
        }
      });
    }
  }

  onDetails(): void {
    console.log('Details button clicked for Lead ID:', this.leadId);
    this.showDetailsModal = true;
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
  }

  /* ================= EFFECTIVE LEAD STATUS ================= */
  getEffectiveLeadStatus(): number {
    if (!this.originalLeadData) return 0;
    const rawSt = Number(
      this.originalLeadData.status !== undefined 
        ? this.originalLeadData.status 
        : (this.originalLeadData.leadStatus !== undefined ? this.originalLeadData.leadStatus : 0)
    );

    // Terminal statuses (Rejected: 20, Dropped: 21, Closed: 22) should never be overridden
    if (rawSt === 20 || rawSt === 21 || rawSt === 22) {
      return rawSt;
    }

    // If backend already determined Full Contract Note (10)
    if (rawSt === 10) {
      return 10;
    }

    // Check if contract notes exist and indicate completion (Status 10)
    if (this.contractNotes && this.contractNotes.length > 0) {
      const hasCompletedCNote = this.contractNotes.some((cn: any) => {
        const stage = String(cn.stage || cn.status || '').trim().toLowerCase();
        const soNumber = cn.soNumber ?? cn.salesOrderNo ?? cn.salesOrderNumber ?? '';
        return stage === 'completed' || (soNumber && String(soNumber).trim() !== '' && String(soNumber).trim().toLowerCase() !== 'n/a' && String(soNumber).trim() !== '0');
      });
      if (hasCompletedCNote) {
        return 10;
      }
    }

    if (rawSt > 0) return rawSt;

    // Fallback if rawSt is 0 or undefined:
    if (this.quotes && this.quotes.length > 0) {
      return 6;
    }
    if (this.opportunities && this.opportunities.length > 0) {
      return 3;
    }
    return 1;
  }

  /* ================= STATUS TEXT & BADGES ================= */
  getStatusLabel(status?: number): string {
    const st = status !== undefined ? status : this.getEffectiveLeadStatus();
    switch (st) {
      case 1: return 'Waiting for Approval';
      case 2: return 'Lead Approved';
      case 3: return 'Opportunity Created';
      case 4: return 'All Opportunities Dropped';
      case 5: return 'All Opps Lost/Dropped';
      case 6: return 'Quote Created';
      case 7: return 'Quote Created';
      case 8: return 'Partial C-Note';
      case 9: return 'C-Note Submitted';
      case 10: return 'Full Contract Note';
      case 21: return 'Lead Dropped';
      case 22: return 'Lead Closed';
      default: return 'Active';
    }
  }

  getLeadStatusBadgeStyle(): any {
    const st = this.getEffectiveLeadStatus();
    switch (st) {
      case 1: return { background: '#fef3c7', color: '#92400e', border: '1px solid #fcd34d' }; // Amber
      case 2: return { background: '#e0f2fe', color: '#0369a1', border: '1px solid #7dd3fc' }; // Blue
      case 3: return { background: '#ede9fe', color: '#6d28d9', border: '1px solid #c4b5fd' }; // Purple
      case 4: return { background: '#ffedd5', color: '#c2410c', border: '1px solid #fdba74' }; // Orange
      case 5: return { background: '#fee2e2', color: '#b91c1c', border: '1px solid #fca5a5' }; // Red-orange
      case 6:
      case 7:
      case 8:
      case 9: return { background: '#ccfbf1', color: '#0f766e', border: '1px solid #5eead4' }; // Teal
      case 10: return { background: '#dcfce7', color: '#15803d', border: '1px solid #86efac' }; // Green
      case 21: return { background: '#fee2e2', color: '#991b1b', border: '1px solid #f87171' }; // Red
      case 22: return { background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1' }; // Slate
      default: return { background: '#f3f4f6', color: '#374151', border: '1px solid #d1d5db' };
    }
  }

  /* ================= USER PERMISSIONS ================= */
  hasDropClosePermission(): boolean {
    if (typeof window === 'undefined' || !window.localStorage) return true;
    
    const role = (localStorage.getItem('role') || '').trim();
    const normalizedRole = role.replace(/[\s_]+/g, '').toUpperCase();
    
    // Check if user is RBH, CH, NSM, SuperAdmin, Admin, or Sales Director
    const managementRoles = [
      'SUPERADMIN', 
      'ADMIN', 
      'SALESDIRECTOR', 
      'REGIONALBRANCHHEAD', 
      'RBH',
      'COUNTRYHEAD', 
      'CH',
      'NATIONALSALESMANAGER', 
      'NSM'
    ];
    if (managementRoles.includes(normalizedRole)) {
      return true;
    }
    
    // Check if current user is the owner of the lead
    const currentUserId = localStorage.getItem('userId');
    const currentUsername = (this.getUsernameFromToken() || localStorage.getItem('sub') || '').toLowerCase().trim();

    const ownerId = this.originalLeadData?.ownerId || this.originalLeadData?.user?.id;
    if (currentUserId && ownerId && String(currentUserId) === String(ownerId)) {
      return true;
    }

    const ownerUsername = (this.originalLeadData?.ownerName || this.originalLeadData?.user?.username || this.originalLeadData?.username || '').toLowerCase().trim();
    if (currentUsername && ownerUsername && (currentUsername === ownerUsername || ownerUsername.includes(currentUsername))) {
      return true;
    }

    // Default fallback if no specific owner set
    if (!ownerId && !ownerUsername) {
      return true;
    }

    return false;
  }

  /* ================= BUTTON VISIBILITY CONDITIONS ================= */
  canDropLead(): boolean {
    if (!this.isEditMode || this.isReadOnly) return false;
    if (!this.hasDropClosePermission()) return false;
    
    const st = this.getEffectiveLeadStatus();
    // Appears ONLY when $leadStatus in { 1, 2, 4 } (Waiting for Approval, Lead Approved, All Opps Dropped)
    // Does NOT appear for Status 3 (Opportunity Created), 5, 6-10, 21, 22
    return st === 1 || st === 2 || st === 4;
  }

  canCloseLead(): boolean {
    if (!this.isEditMode || this.isReadOnly) return false;
    if (!this.hasDropClosePermission()) return false;

    const st = this.getEffectiveLeadStatus();
    // Appears ONLY when $leadStatus in { 5, 10 } (All Opps Lost/Dropped, Full Contract Note)
    // Does NOT appear for Status 1-4, 6-9, 21, 22
    return st === 5 || st === 10;
  }

  canRerouteLead(): boolean {
    if (!this.isEditMode || this.isReadOnly) return false;
    if (typeof window === 'undefined' || !window.localStorage) return false;

    const role = (localStorage.getItem('role') || '').trim();
    const normalizedRole = role.replace(/[\s_]+/g, '').toUpperCase();

    // Re-route must only appear for RBH, CH, and NSM (and SuperAdmin)
    const allowedRerouteRoles = [
      'REGIONALBRANCHHEAD',
      'RBH',
      'COUNTRYHEAD',
      'CH',
      'NATIONALSALESMANAGER',
      'NSM',
      'SUPERADMIN'
    ];
    return allowedRerouteRoles.includes(normalizedRole);
  }

  isReportingUser(): boolean {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    const role = (localStorage.getItem('role') || '').trim();
    const normalizedRole = role.replace(/[\s_]+/g, '').toUpperCase();
    const reportingRoles = [
      'REGIONALBRANCHHEAD',
      'RBH',
      'REGIONALSALESMANAGER',
      'RSM',
      'NATIONALSALESMANAGER',
      'NSM',
      'COUNTRYHEAD',
      'CH',
      'SALESDIRECTOR',
      'SD',
      'GLOBALHEAD',
      'GH',
      'SUPERADMIN'
    ];
    return reportingRoles.includes(normalizedRole);
  }

  onToggleAssignType(type: 'self' | 'others'): void {
    this.assignType = type;
    if (type === 'self') {
      this.selectedAssignUserId = '';
      delete this.errors['assignUserId'];
    } else {
      if (this.assignUsers.length === 0) {
        this.loadAssignUsers();
      }
    }
  }

  loadAssignUsers(): void {
    this.leadservice.getReRouteUsers().subscribe({
      next: (users: any[]) => {
        this.assignUsers = (users || []).map(u => {
          const fullName = `${u.firstName || ''} ${u.lastName || ''}`.trim() || u.username || 'User';
          const empId = u.employeeId || u.username || '';
          const role = u.role?.roleName || u.role?.name || u.roleName || (typeof u.role === 'string' ? u.role : '') || u.role?.shortName || '';
          
          let displayName = fullName;
          if (empId) {
            displayName += ` - ${empId}`;
          }
          if (role) {
            displayName += ` (${role})`;
          } else if (!empId && (u.location || u.locationName)) {
            displayName += ` (${u.location || u.locationName})`;
          }

          return {
            ...u,
            displayName
          };
        });
      },
      error: (err) => {
        console.error('Failed to load assign users:', err);
      }
    });
  }

  onAssignUserChange(): void {
    if (this.selectedAssignUserId) {
      delete this.errors['assignUserId'];
    }
  }

  /* ================= DROP LEAD ACTION ================= */
  onDropLead(): void {
    if (!this.leadId) return;
    const currentLeadId = this.leadId;

    this.confirmService.confirm({
      title: 'Confirm Drop Lead',
      message: 'Are you sure you want to drop this lead? This will cancel non-won opportunities.'
    }).then((confirmed) => {
      if (confirmed) {
        this.leadservice.dropLead(currentLeadId).subscribe({
          next: (res: any) => {
            alert(res.message || 'Lead dropped successfully.');
            this.router.navigate(['/salesmanager/closed-leads']);
          },
          error: (err: any) => {
            console.error('Failed to drop lead:', err);
            alert('Failed to drop lead: ' + (err.error?.message || err.message || 'Server error'));
          }
        });
      }
    });
  }

  /* ================= CLOSE LEAD ACTION ================= */
  onCloseLead(): void {
    if (!this.leadId) return;
    const currentLeadId = this.leadId;

    this.confirmService.confirm({
      title: 'Confirm Close Lead',
      message: 'Are you sure you want to close this lead?'
    }).then((confirmed) => {
      if (confirmed) {
        this.leadservice.closeLead(currentLeadId).subscribe({
          next: (res: any) => {
            alert(res.message || 'Lead closed successfully.');
            this.router.navigate(['/salesmanager/closed-leads']);
          },
          error: (err: any) => {
            console.error('Failed to close lead:', err);
            alert('Failed to close lead: ' + (err.error?.message || err.message || 'Server error'));
          }
        });
      }
    });
  }

  /* ================= RE-ROUTE LEAD MODAL & ACTION ================= */
  showRerouteModal: boolean = false;
  rerouteUsers: any[] = [];
  selectedRerouteUserId: any = '';
  rerouteSubmitting: boolean = false;

  onOpenRerouteModal(): void {
    this.showRerouteModal = true;
    this.selectedRerouteUserId = '';
    this.leadservice.getReRouteUsers().subscribe({
      next: (users: any[]) => {
        this.rerouteUsers = users || [];
      },
      error: (err) => {
        console.error('Failed to load reroute users:', err);
      }
    });
  }

  closeRerouteModal(): void {
    this.showRerouteModal = false;
    this.selectedRerouteUserId = '';
    this.rerouteSubmitting = false;
  }

  onSubmitReroute(): void {
    if (!this.leadId) {
      alert('Invalid Lead ID');
      return;
    }
    const currentLeadId = this.leadId;

    if (!this.selectedRerouteUserId) {
      alert('Please select a Sales Engineer to re-route this lead.');
      return;
    }

    this.rerouteSubmitting = true;
    this.leadservice.reRouteLead(currentLeadId, Number(this.selectedRerouteUserId)).subscribe({
      next: (res: any) => {
        this.rerouteSubmitting = false;
        this.toastService.show(res.message || 'Lead successfully re-assigned!', 'success', 5000);
        this.closeRerouteModal();
        this.loadLeadData(currentLeadId);
      },
      error: (err: any) => {
        this.rerouteSubmitting = false;
        console.error('Failed to reroute lead:', err);
        this.toastService.show('Failed to re-route lead: ' + (err.error?.message || err.message || 'Server error'), 'error', 5000);
      }
    });
  }

  // ================= ADD CUSTOMER & ADD CONTACT POPUP MODALS =================
  showAddCustomerModal = false;
  showAddCustomerInstalledBaseModal = false;
  addCustomerSubmitting = false;
  addCustomerError = '';
  addCustomerCategories: { label: string; value: string; id: number }[] = [];
  addCustomerSubCategories: { label: string; value: string }[] = [];
  addCustomerCities: { label: string; value: string }[] = [];
  private addCustomerCodeTimer: any;
  addCustomerForm: any = this.getEmptyCustomerForm();
  addCustomerInstalledBases: any[] = [];

  showAddContactModal = false;
  addContactSubmitting = false;
  addContactError = '';
  addContactSpecialities: { label: string; value: any }[] = [];
  addContactForm: any = this.getEmptyContactForm();

  private getEmptyCustomerForm(): any {
    return {
      customerName: '',
      customerName1: '',
      customerCategory: '',
      subCategory: '',
      customerEmail: '',
      customerTelephone: '',
      customerMobile: '',
      customerFax: '',
      customerWebsite: '',
      locations: '',
      customerAddress1: '',
      customerAddress2: '',
      customerAddress3: '',
      customerLandmark: '',
      customerPincode: '',
      customerPan: '',
      customerTan: '',
      customerTin: ''
    };
  }

  private getEmptyContactForm(): any {
    return {
      contactSalutation: '',
      contactFirstName: '',
      contactLastName: '',
      specialityId: '',
      customerId: this.leadForm?.customer || '',
      contactMobileNo: '',
      contactTelephone: '',
      contactEmail: '',
      contactFax: '',
      contactAddress1: '',
      contactAddress2: ''
    };
  }

  onAddCustomer() {
    this.addCustomerForm = this.getEmptyCustomerForm();
    this.addCustomerInstalledBases = [];
    this.addCustomerSubCategories = [];
    this.addCustomerError = '';
    this.showAddCustomerModal = true;
    this.cdr.detectChanges();
    this.loadAddCustomerDropdowns();
  }

  closeAddCustomerModal() {
    this.showAddCustomerModal = false;
    this.showAddCustomerInstalledBaseModal = false;
    this.cdr.detectChanges();
  }

  private loadAddCustomerDropdowns(): void {
    if (this.addCustomerCategories.length === 0) {
      this.adminService.getCategoryDropdown().subscribe({
        next: (res: any[]) => {
          this.addCustomerCategories = (Array.isArray(res) ? res : []).map((c: any) => ({
            label: c.customerCategoryName,
            value: c.customerCategoryName,
            id: c.customerCategoryId
          }));
          this.cdr.detectChanges();
        },
        error: (err: any) => console.error('Failed to load customer categories:', err)
      });
    }

    if (this.addCustomerCities.length === 0) {
      this.adminService.getLocationCityDropdown().subscribe({
        next: (cities: any[]) => {
          this.addCustomerCities = (Array.isArray(cities) ? cities : []).map((c: any) => ({
            label: c.name,
            value: c.name
          }));
          this.cdr.detectChanges();
        },
        error: (err: any) => console.error('Failed to load cities:', err)
      });
    }
  }

  onAddCustomerNameChange(name: string): void {
    const companyName = (name || '').trim();
    clearTimeout(this.addCustomerCodeTimer);
    if (companyName.length >= 1) {
      this.addCustomerCodeTimer = setTimeout(() => {
        this.adminService.generateCustomerCode(companyName).subscribe({
          next: (res: any) => {
            if (res && res.customerCode) {
              this.addCustomerForm.customerName1 = res.customerCode;
              this.cdr.detectChanges();
            }
          },
          error: (err: any) => console.error('Failed to generate customer code:', err)
        });
      }, 300);
    } else {
      this.addCustomerForm.customerName1 = '';
    }
  }

  onAddCustomerCategoryChange(categoryName: string): void {
    this.addCustomerForm.subCategory = '';
    this.addCustomerSubCategories = [];
    const cat = this.addCustomerCategories.find(c => c.value === categoryName);
    if (cat?.id) {
      this.adminService.getSubCategoryDropdown(cat.id).subscribe({
        next: (res: any[]) => {
          this.addCustomerSubCategories = (Array.isArray(res) ? res : []).map((sc: any) => ({
            label: sc.name,
            value: sc.name
          }));
          this.cdr.detectChanges();
        },
        error: (err: any) => console.error('Failed to load subcategories:', err)
      });
    }
  }

  openAddCustomerInstalledBaseModal(): void {
    if (this.addCustomerInstalledBases.length === 0) {
      this.addCustomerInstalledBaseRow();
    }
    this.showAddCustomerInstalledBaseModal = true;
    this.cdr.detectChanges();
  }

  closeAddCustomerInstalledBaseModal(): void {
    this.showAddCustomerInstalledBaseModal = false;
    this.cdr.detectChanges();
  }

  addCustomerInstalledBaseRow(): void {
    this.addCustomerInstalledBases.push({
      competitors: '',
      productModel: '',
      quantity: null,
      make: '',
      yearOfPurchase: '',
      replacementYear: ''
    });
  }

  removeAddCustomerInstalledBaseRow(index: number): void {
    if (this.addCustomerInstalledBases.length > 1) {
      this.addCustomerInstalledBases.splice(index, 1);
    }
  }

  submitAddCustomerModal(): void {
    const f = this.addCustomerForm;
    if (
      !f.customerName?.trim() ||
      !f.customerCategory ||
      !f.subCategory ||
      !f.customerEmail?.trim() ||
      !String(f.customerMobile || '').trim() ||
      !f.locations ||
      !f.customerAddress1?.trim()
    ) {
      this.addCustomerError = 'Please fill in all required customer fields marked with *.';
      return;
    }

    this.addCustomerError = '';
    this.addCustomerSubmitting = true;

    const cleanInstalledBases = (this.addCustomerInstalledBases || [])
      .filter(b => {
        if (!b) return false;
        const comp = (b.competitors || '').toString().trim();
        const model = (b.productModel || '').toString().trim();
        const make = (b.make || '').toString().trim();
        const qty = b.quantity;
        const yop = (b.yearOfPurchase || '').toString().trim();
        const repYr = (b.replacementYear || '').toString().trim();
        return comp !== '' || model !== '' || make !== '' || (qty !== null && qty !== undefined && qty !== '') || yop !== '' || repYr !== '';
      })
      .map(b => ({
        customerInstalledBaseId: null,
        competitors: (b.competitors || '').toString().trim(),
        productModel: (b.productModel || '').toString().trim(),
        make: (b.make || '').toString().trim(),
        quantity: (b.quantity !== null && b.quantity !== undefined && b.quantity !== '') ? Number(b.quantity) : null,
        yearOfPurchase: (b.yearOfPurchase !== null && b.yearOfPurchase !== undefined && b.yearOfPurchase !== '') ? Number(b.yearOfPurchase) : null,
        replacementYear: (b.replacementYear !== null && b.replacementYear !== undefined && b.replacementYear !== '') ? Number(b.replacementYear) : null
      }));

    const payload: any = {
      ...f,
      customerStatus: 1,
      customerCategoryName: f.customerCategory,
      subcategoryName: f.subCategory,
      cityName: [f.locations],
      customerInstalledBaseDTO: cleanInstalledBases
    };
    delete payload.customerCategory;
    delete payload.subCategory;
    delete payload.locations;

    this.adminService.createCustomer(payload).subscribe({
      next: (res: any) => {
        this.addCustomerSubmitting = false;
        this.showAddCustomerModal = false;
        this.showAddCustomerInstalledBaseModal = false;
        this.toastService.success('Customer created successfully');

        const createdName = f.customerName.trim();
        const createdId = res?.customerId || res?.data?.customerId || res?.id;

        this.leadservice.getCustomers().subscribe({
          next: (data) => {
            this.customersData = data;
            this.setFieldOptions('customer', data, 'customerName', 'customerId');
            this.filteredCustomerOptions = this.leadFields.find(field => field.name === 'customer')?.options || [];
            const matched = createdId
              ? data.find((c: any) => c.customerId == createdId)
              : data.find((c: any) => (c.customerName || '').trim().toLowerCase() === createdName.toLowerCase());
            if (matched?.customerId) {
              this.selectCustomerOption(matched.customerId);
            }
            this.cdr.detectChanges();
          }
        });
      },
      error: (err: any) => {
        this.addCustomerSubmitting = false;
        const rawMessage = typeof err?.error === 'string'
          ? err.error
          : (err?.error?.message || err?.message || 'Failed to create customer');
        this.addCustomerError = rawMessage;
        this.toastService.error(rawMessage);
        this.cdr.detectChanges();
      }
    });
  }

  onAddContact() {
    this.addContactForm = this.getEmptyContactForm();
    this.addContactError = '';
    this.showAddContactModal = true;
    this.cdr.detectChanges();
    this.loadAddContactDropdowns();
  }

  closeAddContactModal() {
    this.showAddContactModal = false;
    this.cdr.detectChanges();
  }

  private loadAddContactDropdowns(): void {
    if (this.addContactSpecialities.length === 0) {
      this.adminService.getSpecialityDropDown().subscribe({
        next: (res: any) => {
          const list = Array.isArray(res) ? res : (res ? [res] : []);
          this.addContactSpecialities = list.map((s: any) => ({
            label: s.specialityName,
            value: s.specialityId
          }));
          this.cdr.detectChanges();
        },
        error: (err: any) => console.error('Failed to load specialities:', err)
      });
    }

    if (!this.customersData || this.customersData.length === 0) {
      this.leadservice.getCustomers().subscribe({
        next: (data) => {
          this.customersData = data;
          this.setFieldOptions('customer', data, 'customerName', 'customerId');
          this.filteredCustomerOptions = this.leadFields.find(f => f.name === 'customer')?.options || [];
          this.cdr.detectChanges();
        }
      });
    }
  }

  submitAddContactModal(): void {
    const f = this.addContactForm;
    if (
      !f.contactSalutation?.trim() ||
      !f.contactFirstName?.trim() ||
      !f.contactLastName?.trim() ||
      !f.specialityId ||
      !f.customerId ||
      !String(f.contactMobileNo || '').trim() ||
      !f.contactEmail?.trim() ||
      !f.contactAddress1?.trim() ||
      !f.contactAddress2?.trim()
    ) {
      this.addContactError = 'Please fill in all required contact fields marked with *.';
      return;
    }

    this.addContactError = '';
    this.addContactSubmitting = true;

    const payload: any = {
      contactId: 0,
      contactSalutation: f.contactSalutation.trim(),
      contactFirstName: f.contactFirstName.trim(),
      contactLastName: f.contactLastName.trim(),
      contactTelephone: f.contactTelephone ?? '',
      contactMobileNo: String(f.contactMobileNo).trim(),
      contactFax: f.contactFax ?? '',
      contactEmail: f.contactEmail.trim(),
      contactAddress1: f.contactAddress1.trim(),
      contactAddress2: f.contactAddress2.trim(),
      specialityId: f.specialityId,
      customerId: f.customerId,
      contactStatus: 1
    };

    this.adminService.createContact(payload).subscribe({
      next: (res: any) => {
        this.addContactSubmitting = false;
        this.showAddContactModal = false;
        this.toastService.success('Contact created successfully');

        if (!this.leadForm.customer && f.customerId) {
          this.leadForm.customer = f.customerId;
        }

        const createdEmail = f.contactEmail.trim().toLowerCase();
        const createdId = res?.contactId || res?.data?.contactId || res?.id;

        this.leadservice.getContacts().subscribe({
          next: (data) => {
            this.contactPersonsData = data;
            let filteredContacts = data;
            if (this.leadForm.customer) {
              filteredContacts = data.filter((c: any) =>
                (c.customer && (c.customer.customerId == this.leadForm.customer || c.customer.id == this.leadForm.customer)) ||
                c.customerId == this.leadForm.customer
              );
            }
            this.updateContactOptions('contact1', filteredContacts);
            this.updateContactOptions('contact2', filteredContacts);

            const matched = createdId
              ? filteredContacts.find((c: any) => c.contactId == createdId)
              : filteredContacts.find((c: any) => (c.contactEmail || '').trim().toLowerCase() === createdEmail);
            if (matched?.contactId && !this.leadForm.contact1) {
              this.selectContact1Option(matched.contactId);
            }
            this.cdr.detectChanges();
          }
        });
      },
      error: (err: any) => {
        this.addContactSubmitting = false;
        const msg = err?.error?.message || 'Failed to save contact';
        this.addContactError = msg;
        this.toastService.error(msg);
        this.cdr.detectChanges();
      }
    });
  }

  onCustomerDetails(customerId: any): void {
    console.log('Customer details clicked for customer ID:', customerId);
    if (!customerId) {
      alert('No customer selected');
      return;
    }

    this.customerService.getCustomerById(Number(customerId)).subscribe({
      next: (res: any) => {
        this.selectedCustomer = res && res.customer ? res.customer : res;
        this.showCustomerDetailsModal = true;
        console.log('Opening Customer Details Modal for:', this.selectedCustomer);
      },
      error: (err) => {
        console.error('Failed to load customer details:', err);
        alert('Failed to load customer details from server.');
      }
    });
  }

  onCustomerAction2(customerId: any): void {
    console.log('Customer action 2 clicked for customer ID:', customerId);
    let id = customerId || this.leadForm?.customer || (this.originalLeadData as any)?.customerId || (this.originalLeadData as any)?.customer?.customerId;
    if (typeof id === 'object' && id !== null) {
      id = id.customerId || id.id || id.value;
    }
    const numericId = Number(id);
    if (!numericId || isNaN(numericId)) {
      alert('No customer selected');
      return;
    }

    const extractList = (res: any): any[] => {
      if (!res) return [];
      if (Array.isArray(res)) return res;
      if (Array.isArray(res.installedBases)) return res.installedBases;
      if (Array.isArray(res.customerInstalledBaseDTO)) return res.customerInstalledBaseDTO;
      if (Array.isArray(res.data)) return res.data;
      if (res.data && Array.isArray(res.data.installedBases)) return res.data.installedBases;
      if (res.customer && Array.isArray(res.customer.installedBases)) return res.customer.installedBases;
      if (Array.isArray(res.content)) return res.content;
      return [];
    };

    const getCustomerName = (): string => {
      const selectedOpt = this.leadFields.find(f => f.name === 'customer')?.options?.find(o => o.value == numericId);
      return selectedOpt?.label || (this.originalLeadData as any)?.customerName || (this.originalLeadData as any)?.customer?.customerName || '';
    };

    const fetchByNameFallback = () => {
      const name = getCustomerName();
      if (!name) {
        this.installationBaseDetails = [];
        this.showInstallationBaseDetailsModal = true;
        return;
      }
      const matchName = name.trim().toLowerCase();
      const matchingCusts = (this.customersData || []).filter((c: any) => {
        const cName = (c.customerName || c.name || '').trim().toLowerCase();
        return cName === matchName;
      });

      const altIds = matchingCusts
        .map((c: any) => c.customerId || c.id)
        .filter((idVal: any) => idVal && Number(idVal) !== numericId);

      if (altIds.length > 0) {
        let foundRecords: any[] = [];
        let completed = 0;
        altIds.forEach((altId: any) => {
          this.customerService.getInstallationBase(Number(altId)).subscribe({
            next: (records: any) => {
              completed++;
              let list = extractList(records);
              if (list.length === 0) {
                this.customerService.getCustomerById(Number(altId)).subscribe({
                  next: (res: any) => {
                    const installed = extractList(res);
                    if (installed.length > 0 && foundRecords.length === 0) {
                      foundRecords = installed;
                    }
                    if (completed === altIds.length) {
                      this.installationBaseDetails = foundRecords;
                      this.showInstallationBaseDetailsModal = true;
                    }
                  },
                  error: () => {
                    if (completed === altIds.length) {
                      this.installationBaseDetails = foundRecords;
                      this.showInstallationBaseDetailsModal = true;
                    }
                  }
                });
              } else {
                if (list.length > 0 && foundRecords.length === 0) {
                  foundRecords = list;
                }
                if (completed === altIds.length) {
                  this.installationBaseDetails = foundRecords;
                  this.showInstallationBaseDetailsModal = true;
                }
              }
            },
            error: () => {
              completed++;
              if (completed === altIds.length) {
                this.installationBaseDetails = foundRecords;
                this.showInstallationBaseDetailsModal = true;
              }
            }
          });
        });
      } else {
        this.installationBaseDetails = [];
        this.showInstallationBaseDetailsModal = true;
      }
    };

    // Level 1: Check if already present in original lead data
    const origCustId = (this.originalLeadData as any)?.customerId || (this.originalLeadData as any)?.customer?.customerId;
    const origInstalled = (this.originalLeadData as any)?.installedBases;
    if (origCustId == numericId && Array.isArray(origInstalled) && origInstalled.length > 0) {
      console.log('Using pre-loaded installation base from originalLeadData:', origInstalled);
      this.installationBaseDetails = origInstalled;
      this.showInstallationBaseDetailsModal = true;
      return;
    }

    // Level 2: Try getInstallationBase API
    this.customerService.getInstallationBase(numericId).subscribe({
      next: (records: any) => {
        const list = extractList(records);
        console.log('Loaded customer installation base from getInstallationBase API:', list);
        if (list.length > 0) {
          this.installationBaseDetails = list;
          this.showInstallationBaseDetailsModal = true;
        } else {
          // Level 3: Try getCustomerById API
          this.customerService.getCustomerById(numericId).subscribe({
            next: (res: any) => {
              const installed = extractList(res);
              console.log('Loaded customer installation base from getCustomerById API:', installed);
              if (installed.length > 0) {
                this.installationBaseDetails = installed;
                this.showInstallationBaseDetailsModal = true;
              } else {
                fetchByNameFallback();
              }
            },
            error: () => {
              fetchByNameFallback();
            }
          });
        }
      },
      error: (err) => {
        console.error('Failed to load customer installation base details from backend, trying fallback:', err);
        this.customerService.getCustomerById(numericId).subscribe({
          next: (res: any) => {
            const installed = extractList(res);
            if (installed.length > 0) {
              this.installationBaseDetails = installed;
              this.showInstallationBaseDetailsModal = true;
            } else {
              fetchByNameFallback();
            }
          },
          error: () => {
            fetchByNameFallback();
          }
        });
      }
    });
  }

  closeInstallationBaseDetailsModal(): void {
    this.showInstallationBaseDetailsModal = false;
    this.installationBaseDetails = [];
  }

  closeCustomerDetailsModal(): void {
    this.showCustomerDetailsModal = false;
    this.selectedCustomer = null;
  }

  get showBlockVisitButton(): boolean {
    const visitReq = this.leadForm?.visitRequirement === 'Yes' || this.leadForm?.visitRequirement === 1;
    const isApproved = this.rawLeadStatus !== 1;
    return !!(this.isEditMode && visitReq && isApproved);
  }

  onBlockVisit(): void {
    if (this.leadId) {
      this.router.navigate(['/planDemo/Add'], { queryParams: { leadId: this.leadId } });
    } else {
      this.toastService.info('Block Visit action triggered.');
    }
  }

  formatCustomerValue(val: any): string {
    if (val === null || val === undefined || val === 0 || val === '0' || val === 'null' || val === 'NULL') {
      return '';
    }
    return String(val).trim();
  }

  revisionHistoryData: any = {
    quoteRef: '',
    opportunityDetails: '',
    revisionHistory: []
  };

  onQuoteRevisionInfo(row: any) {
    const numId = this.getNumericQuoteId(row);
    if (numId > 0) {
      this.leadservice.getQuoteRevisionDetails(numId).subscribe({
        next: (res: any) => {
          console.log('Quote Revision Details loaded:', res);
          if (res && res.data) {
            this.revisionHistoryData = res.data;
          }
          this.showRevisionHistoryModal = true;
        },
        error: (err: any) => {
          console.error('Error loading revision history:', err);
          this.showRevisionHistoryModal = true;
        }
      });
    } else {
      this.showRevisionHistoryModal = true;
    }
  }

  canAddRevision(row: any): boolean {
    if (!row) return false;

    // 1. Only show + on the latest revision of the quote
    if (row.quoteRevisionId && row.maxQuoteRevisionId && row.quoteRevisionId !== row.maxQuoteRevisionId) {
      return false;
    }

    const status = (row.quoteStatus || row.status || '').toString().toLowerCase();

    // 2. If already converted to Contract Note, lost, or dropped, hide '+'
    if (status.includes('contract note') || status.includes('lost') || status.includes('dropped')) {
      return false;
    }

    // 3. If currently Pending approval, hide '+' (vanishes)
    if (status.includes('pending')) {
      return false;
    }

    // 4. If Rejected or Approved, show '+'
    return true;
  }

  onQuoteRevisionAdd(row: any) {
    const id = row?.quoteId || row?.quoteRevisionId || row?.id || this.leadId || '31';
    this.router.navigate(['/quoteRevision', id], {
      queryParams: { leadId: this.leadId }
    });
  }

  openAddContractNoteModal(): void {
    this.contractNoteFormModel = {
      quoteRevisionId: '',
      purchaseOrderNo: '',
      dateOfPurchaseOrder: '',
      institutionCode: '',
      billingToParty: ''
    };
    this.contractNoteErrors = {};
    // Open modal first, then fetch quote options so the dropdown is populated when modal is used
    this.showAddContractNoteModal = true;
    this.loadContractNoteQuoteOptions();
  }

  closeAddContractNoteModal(): void {
    this.showAddContractNoteModal = false;
    this.contractNoteErrors = {};
  }

  validateContractNoteForm(): boolean {
    this.contractNoteErrors = {};

    if (!this.contractNoteFormModel.quoteRevisionId) {
      this.contractNoteErrors['quoteRevisionId'] = 'Quote is required.';
    }
    if (!this.contractNoteFormModel.purchaseOrderNo?.trim()) {
      this.contractNoteErrors['purchaseOrderNo'] = 'PO Number is required.';
    }
    if (!this.contractNoteFormModel.dateOfPurchaseOrder) {
      this.contractNoteErrors['dateOfPurchaseOrder'] = 'PO Date is required.';
    }
    if (!this.contractNoteFormModel.institutionCode?.trim()) {
      this.contractNoteErrors['institutionCode'] = 'Institution Code is required.';
    }
    if (!this.contractNoteFormModel.billingToParty?.trim()) {
      this.contractNoteErrors['billingToParty'] = 'Billing to Party is required.';
    }

    return Object.keys(this.contractNoteErrors).length === 0;
  }

  submitContractNote(): void {
    if (this.contractNoteSubmitting) {
      return;
    }

    if (!this.validateContractNoteForm()) {
      return;
    }

    const quoteRevisionId = Number(this.contractNoteFormModel.quoteRevisionId);
    const selectedQuote = this.contractNoteQuoteOptions.find(option => option.id === quoteRevisionId);
    const payload: any = {
      quoteRevisionId,
      quoteRevisionIds: [quoteRevisionId],
      quoteId: selectedQuote?.quoteId,
      quoteRefId: selectedQuote?.quoteRefId,
      purchaseOrderNo: this.contractNoteFormModel.purchaseOrderNo,
      poNumber: this.contractNoteFormModel.purchaseOrderNo,
      dateOfPurchaseOrder: this.contractNoteFormModel.dateOfPurchaseOrder,
      poDate: this.contractNoteFormModel.dateOfPurchaseOrder,
      institutionCode: this.contractNoteFormModel.institutionCode,
      billingToParty: this.contractNoteFormModel.billingToParty
    };
    if (this.leadId != null) {
      payload.leadId = this.leadId;
    }

    console.log('Submitting Contract Note payload:', payload);
    this.contractNoteSubmitting = true;

    this.leadservice.createContractNote(payload).subscribe({
      next: (response: any) => {
        this.contractNoteSubmitting = false;
        this.toastService.success('Contract note created successfully.');
        this.closeAddContractNoteModal();
        this.loadContractNoteDetails();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.contractNoteSubmitting = false;
        console.error('Failed to submit contract note:', err);
        const errMsg = err?.error?.message || err?.error?.error || 'Failed to submit contract note. Please try again.';
        this.toastService.error(errMsg);
        if (errMsg.toLowerCase().includes('po number')) {
          this.contractNoteErrors['purchaseOrderNo'] = errMsg;
        } else {
          this.contractNoteErrors['general'] = errMsg;
        }
        this.cdr.detectChanges();
      }
    });
  }

  /* ================= QUOTE METHODS ================= */
  loadQuotes(): void {
    if (this.leadId) {
      this.leadservice.getQuotesByLead(this.leadId).subscribe({
        next: (res: any) => {
          const list = Array.isArray(res) ? res : (res?.data || res?.content || []);
          const latestOnly = list.filter((q: any) => 
            !q.quoteRevisionId || !q.maxQuoteRevisionId || q.quoteRevisionId == q.maxQuoteRevisionId
          );
          const quotesToDisplay = latestOnly.length > 0 ? latestOnly : list;
          this.quotes = quotesToDisplay.map((q: any) => {
            let disc = q.discount;
            if (typeof disc === 'string') {
              const num = parseFloat(disc.replace('%', ''));
              if (!isNaN(num)) {
                disc = num.toFixed(2) + '%';
              }
            } else if (typeof disc === 'number') {
              disc = disc.toFixed(2) + '%';
            }
            return {
              ...q,
              discount: disc
            };
          });
        },
        error: (err) => console.error('Failed to load quotes:', err)
      });
    }
  }

  private getNumericQuoteId(quoteIdParam: any): number {
    if (typeof quoteIdParam === 'number') return quoteIdParam;
    if (typeof quoteIdParam === 'object' && quoteIdParam !== null) {
      if (quoteIdParam.quoteId) return this.getNumericQuoteId(quoteIdParam.quoteId);
      if (quoteIdParam.id) return this.getNumericQuoteId(quoteIdParam.id);
    }
    if (typeof quoteIdParam === 'string') {
      if (quoteIdParam.includes('-')) {
        const parts = quoteIdParam.split('-');
        if (parts.length >= 3 && !isNaN(Number(parts[2]))) {
          return parseInt(parts[2], 10);
        }
        return parseInt(quoteIdParam.replace(/\D/g, '') || '0', 10);
      }
      return parseInt(quoteIdParam, 10) || 0;
    }
    return 0;
  }

  onDownloadQuote(quoteId: any): void {
    const numId = this.getNumericQuoteId(quoteId);
    this.leadservice.downloadQuotePdf(numId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Quote_${numId}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      },
      error: (err) => console.error('Failed to download quote PDF:', err)
    });
  }

  onViewQuote(quoteId: any): void {
    const numId = this.getNumericQuoteId(quoteId);
    const newWindow = window.open('', '_blank');
    if (newWindow) {
      newWindow.document.write('<html><body style="font-family:sans-serif; padding:20px;"><h3>Loading PDF...</h3></body></html>');
    }
    
    this.leadservice.downloadQuotePdf(numId).subscribe({
      next: (blob) => {
        const fileURL = URL.createObjectURL(blob);
        if (newWindow) {
          newWindow.location.href = fileURL;
        }
      },
      error: (err) => {
        console.error('Failed to view quote PDF:', err);
        if (newWindow) {
          newWindow.document.open();
          newWindow.document.write('<html><body style="font-family:sans-serif; padding:20px;"><h3 style="color:red;">Failed to load PDF</h3><p>Could not fetch PDF from server.</p></body></html>');
          newWindow.document.close();
        }
      }
    });
  }

  openAddQuoteModal(): void {
    this.quoteSubmitting = false;
    this.showAddQuoteModal = true;
    this.quoteForm = { opportunityId: '', billingInfoId: '', dealerCommission: '', companyId: '', dealerId: '' };
    
    if (this.leadId) {
      console.log('openAddQuoteModal: fetching opportunities for leadId:', this.leadId);
      this.leadservice.getOpportunitiesByLeadId(this.leadId).subscribe({
        next: (res: any) => {
          console.log('openAddQuoteModal: fetched opportunities:', res);
          const data = res?.data || res?.content || (Array.isArray(res) ? res : []);
          const allOpps = data || [];
          const filterOpps = (quotesList: any[]) => {
            const existingOppIds = new Set(
              (quotesList || []).map((q: any) => Number(q.opportunityId || q.opportunity_id)).filter((id: any) => !isNaN(id) && id > 0)
            );
            this.quoteOpportunities = allOpps.filter((opp: any) => {
              const oppId = Number(opp.id || opp.opportunityId);
              return !existingOppIds.has(oppId);
            });
            if (this.quoteOpportunities.length > 0) {
              this.quoteForm.opportunityId = this.quoteOpportunities[0].id || this.quoteOpportunities[0].opportunityId;
            } else {
              this.quoteForm.opportunityId = '';
            }
            this.cdr.detectChanges();
          };

          if (this.leadId) {
            this.leadservice.getQuotesByLead(this.leadId).subscribe({
              next: (qRes: any) => {
                this.quotes = qRes || [];
                filterOpps(this.quotes);
              },
              error: () => filterOpps(this.quotes || [])
            });
          } else {
            filterOpps(this.quotes || []);
          }
        },
        error: (err) => console.error('Failed to load opportunities for quote:', err)
      });

      this.leadservice.getBillingOptions().subscribe({
        next: (res: any) => {
          console.log('Billing options response:', res);
          this.quoteBillingOptions = Array.isArray(res) ? res : (res?.data || []);
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Failed to load billing options:', err)
      });

      this.leadservice.getCompanyOptions().subscribe({
        next: (res: any) => {
          console.log('Company options response:', res);
          const list = Array.isArray(res) ? res : (res?.data || []);
          this.quoteCompanyOptions = list.map((c: any) => ({ id: c.id || c.companyId, name: c.name || c.companyName }));
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Failed to load company options:', err)
      });

      this.leadservice.getDealers().subscribe({
        next: (res: any) => {
          console.log('Dealer options response:', res);
          const list = Array.isArray(res) ? res : (res?.data || []);
          this.quoteDealerOptions = list.map((d: any) => ({ id: d.id || d.dealerId, name: d.name || d.dealerName }));
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Failed to load dealer options:', err)
      });
    }
  }

  submitQuote(): void {
    if (this.quoteSubmitting) {
      return;
    }

    if (!this.quoteForm.opportunityId || !this.quoteForm.billingInfoId || !this.quoteForm.companyId) {
      this.toastService.error('Please fill required fields (Opportunity, Billing Name, Billing Through)');
      return;
    }
    
    const payload = {
      opportunityIds: [Number(this.quoteForm.opportunityId)],
      billingInfoId: Number(this.quoteForm.billingInfoId),
      dealerCommission: this.quoteForm.dealerCommission ? Number(this.quoteForm.dealerCommission) : 0,
      dealerId: Number(this.quoteForm.dealerId),
      companyId: Number(this.quoteForm.companyId)
    };

    this.quoteSubmitting = true;

    this.leadservice.saveQuote(payload).subscribe({
      next: (res: any) => {
        this.quoteSubmitting = false;
        if (res && res.status === false) {
          this.toastService.error(res.message || 'Quote already exists for this opportunity.');
        } else {
          this.toastService.success('Quote saved successfully!');
          this.showAddQuoteModal = false;
          this.loadQuotes();
        }
      },
      error: (err: any) => {
        this.quoteSubmitting = false;
        console.error('Failed to save quote:', err);
        const errMsg = err?.error?.message || 'Failed to save quote';
        this.toastService.error(errMsg);
      }
    });
  }
}
