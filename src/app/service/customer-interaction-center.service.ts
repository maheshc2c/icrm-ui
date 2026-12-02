import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable, map } from "rxjs";
import { TrackLead, PaginationRequest, TrackLeadResponse } from "../models/track-lead-cic.model";
import { AuthService } from "./auth-service";

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class CustomerInteractionCenterService {

  private baseUrl = environment.baseUrl;

  constructor(
    private http: HttpClient,
    private auth: AuthService
  ) {}

  private getAuthHeaders(): HttpHeaders {
    const token = this.auth.getToken();

    if (!token) {
      console.error('❌ No token found');
      return new HttpHeaders({ 'Content-Type': 'application/json' });
    }

    return new HttpHeaders({
      Authorization: token.startsWith('Bearer ') ? token : `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  getTrackLeads(pagination: PaginationRequest): Observable<TrackLeadResponse> {
    return this.http.post<TrackLeadResponse>(
      `${this.baseUrl}/sales/cic/view-track`,
      { pagination },
      { headers: this.getAuthHeaders() }
    );
  }

  approveLead(leadId: number): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/sales/cic/approve/${leadId}`,
      {},
      { 
        headers: this.getAuthHeaders(),
        responseType: 'text'
      }
    );
  }

  rejectLead(leadId: number): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/sales/cic/reject/${leadId}`,
      {},
      { 
        headers: this.getAuthHeaders(),
        responseType: 'text'
      }
    );
  }

  getLeadById(leadId: number): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/sales/cic/edit-lead/${leadId}`,
      { headers: this.getAuthHeaders() }
    );
  }

  editLead(dto: any): Observable<any> {
    return this.http.put<any>(
      `${this.baseUrl}/sales/cic/editLeads`,
      dto,
      { headers: this.getAuthHeaders() }
    );
  }

  getInstalledBase(customerId: number): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/sales/cic/installed-base/${customerId}`,
      { headers: this.getAuthHeaders() }
    );
  }

  getDistributors(): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/sales/cic/distributor`,
      { headers: this.getAuthHeaders() }
    );
  }

  getSiteReadiness(): Observable<any> {
    return this.http.get<any>(
      `${this.baseUrl}/sales/cic/site-readiness`,
      { headers: this.getAuthHeaders() }
    );
  }

  getDropdownCustomers(query: string): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.baseUrl}/sales/searchcustomer?name=${encodeURIComponent(query)}`,
      { headers: this.getAuthHeaders() }
    );
  }

  getDropdownOwners(query: string): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.baseUrl}/sales/searchuserrole?name=${encodeURIComponent(query)}`,
      { headers: this.getAuthHeaders() }
    );
  }

  getOpenSoEntries(page: number, size: number, cnoteId?: string, cnoteType?: string, customerName?: string): Observable<any> {
    const cnoteIdNum = cnoteId ? parseInt(cnoteId) : null;
    const typeVal = cnoteType === 'Regular' || cnoteType === '1' ? 1 : (cnoteType === 'Purchase Order' || cnoteType === '2' ? 2 : null);

    const requestBody = {
      cnoteId: cnoteIdNum,
      cnoteType: typeVal,
      customerName: customerName || null,
      pagination: {
        pageNumber: page,
        pageSize: size,
        sortBy: 'cnoteId',
        sortOrder: 'desc'
      }
    };

    return this.http.post<any>(
      `${this.baseUrl}/contract/so-entries/open`,
      requestBody,
      { headers: this.getAuthHeaders() }
    );
  }

  getClosedSoEntries(page: number, size: number, cnoteId?: string, cnoteType?: string, customerName?: string): Observable<any> {
    const cnoteIdNum = cnoteId ? parseInt(cnoteId) : null;
    const typeVal = cnoteType === 'Regular' || cnoteType === '1' ? 1 : (cnoteType === 'Purchase Order' || cnoteType === '2' ? 2 : null);

    const requestBody = {
      cnoteId: cnoteIdNum,
      cnoteType: typeVal,
      customerName: customerName || null,
      pagination: {
        pageNumber: page,
        pageSize: size,
        sortBy: 'cnoteId',
        sortOrder: 'desc'
      }
    };

    return this.http.post<any>(
      `${this.baseUrl}/contract/so-entries/closed`,
      requestBody,
      { headers: this.getAuthHeaders() }
    );
  }

  updateSoNumbers(updates: any[]): Observable<any> {
    return this.http.put(
      `${this.baseUrl}/contract/so-entries/update`,
      updates,
      { headers: this.getAuthHeaders(), responseType: 'text' }
    );
  }

  bulkUploadSoEntries(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    
    // We override Content-Type header so the browser sets the boundary correctly for Multipart Form Data
    const headers = this.getAuthHeaders();
    const headersWithoutContentType = new HttpHeaders({
      Authorization: headers.get('Authorization') || ''
    });

    return this.http.post(
      `${this.baseUrl}/contract/so-entries/upload`,
      formData,
      { headers: headersWithoutContentType, responseType: 'text' }
    );
  }

  downloadContractNotePdf(cnoteId: number): Observable<Blob> {
    return this.http.get(
      `${this.baseUrl}/contract/so-entries/download/${cnoteId}`,
      { headers: this.getAuthHeaders(), responseType: 'blob' }
    );
  }

  downloadSoEntriesExcel(cnoteId?: string, cnoteType?: string, customerName?: string, isOpen: boolean = true): Observable<Blob> {
    const cnoteIdNum = cnoteId ? parseInt(cnoteId) : null;
    const typeVal = cnoteType === 'Regular' || cnoteType === '1' ? 1 : (cnoteType === 'Purchase Order' || cnoteType === '2' ? 2 : null);

    const requestBody = {
      cnoteId: cnoteIdNum,
      cnoteType: typeVal,
      customerName: customerName || null,
      pagination: {
        pageNumber: 0,
        pageSize: 10,
        sortBy: 'cnoteId',
        sortOrder: 'desc'
      }
    };

    return this.http.post(
      `${this.baseUrl}/contract/so-entries/download?isOpen=${isOpen}`,
      requestBody,
      { headers: this.getAuthHeaders(), responseType: 'blob' }
    );
  }
}
