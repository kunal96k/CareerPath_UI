import React, { createContext, useContext, useState } from 'react';
import {
  COMPANY_LOGO_TINTS,
  SEEDED_ADMIN_COMPANIES,
  SEEDED_COMPANY_CONTACTS,
  type AgreementStatus,
  type CompanyActivityEvent,
  type CompanyAddress,
  type CompanyAgreement,
  type CompanyAgreementDocument,
  type CompanyContactRecord,
  type CompanyContactStatus,
  type CompanyContactType,
  type CompanyRecord,
  type CompanySizeRange,
  type CompanyStatus,
  type CompanyTypeOption,
  type HiringPartnershipStatus,
  type HiringRelationshipType,
} from '../data/adminCompaniesMockData';
import {
  COMPANIES_REFERENCE_DATE,
  getCompanyInitials,
  normalizeWebsiteUrl,
} from '../utils/adminCompaniesHelpers';
import { sanitizePlainText } from '../utils/inputSecurity';

export interface SaveCompanyPayload {
  name: string;
  logoUrl?: string;
  website: string;
  industry: string;
  companyType: CompanyTypeOption;
  description: string;
  yearEstablished: string;
  companySize: CompanySizeRange;
  address: CompanyAddress;
  partnershipStatus: HiringPartnershipStatus;
  hiringRelationshipType: HiringRelationshipType;
  preferredHiringRoles: string[];
  hiringDepartments: string[];
  requiredSkills: string[];
  partnershipNotes: string;
  currentlyHiring: boolean;
  companyStatus: CompanyStatus;
  agreement: CompanyAgreement;
  isDraft?: boolean;
}

export interface PrimaryRecruiterPayload {
  fullName: string;
  designation: string;
  officialEmail: string;
  mobileNumber: string;
  alternateMobile: string;
}

export interface SaveContactPayload {
  companyId: string;
  fullName: string;
  designation: string;
  officialEmail: string;
  mobileNumber: string;
  alternateMobile: string;
  contactType: CompanyContactType;
  linkedInUrl: string;
  internalNotes: string;
  status: CompanyContactStatus;
}

export interface UpdateAgreementPayload {
  status: AgreementStatus;
  startDate: string;
  endDate: string;
  internalRemarks: string;
  document?: CompanyAgreementDocument | null;
}

interface AdminCompaniesContextValue {
  companies: CompanyRecord[];
  contacts: CompanyContactRecord[];
  getCompanyById: (id: string) => CompanyRecord | undefined;
  getContactsByCompanyId: (companyId: string) => CompanyContactRecord[];
  addCompany: (
    payload: SaveCompanyPayload,
    primaryRecruiter?: PrimaryRecruiterPayload | null
  ) => CompanyRecord;
  updateCompany: (
    companyId: string,
    payload: SaveCompanyPayload,
    primaryRecruiter?: PrimaryRecruiterPayload | null
  ) => void;
  setCompanyStatus: (companyId: string, status: CompanyStatus) => void;
  deleteCompany: (companyId: string) => void;
  updateCompanyAgreement: (companyId: string, payload: UpdateAgreementPayload) => void;
  removeCompanyAgreementDocument: (companyId: string) => void;
  addContact: (payload: SaveContactPayload) => CompanyContactRecord;
  updateContact: (contactId: string, payload: SaveContactPayload) => void;
  toggleContactStatus: (contactId: string) => void;
  deleteContact: (contactId: string) => void;
}

const AdminCompaniesContext = createContext<AdminCompaniesContextValue | undefined>(undefined);

function buildTimestamp(): string {
  const now = new Date();
  return now.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function createActivityEvent(
  action: CompanyActivityEvent['action'],
  details: string
): CompanyActivityEvent {
  return {
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    actor: 'Kunal Patil',
    timestamp: buildTimestamp(),
    details,
  };
}

export function AdminCompaniesProvider({ children }: { children: React.ReactNode }) {
  const [companies, setCompanies] = useState<CompanyRecord[]>(SEEDED_ADMIN_COMPANIES);
  const [contacts, setContacts] = useState<CompanyContactRecord[]>(SEEDED_COMPANY_CONTACTS);

  const getCompanyById = (id: string) => companies.find((c) => c.id === id);

  const getContactsByCompanyId = (companyId: string) =>
    contacts.filter((c) => c.companyId === companyId);

  const addCompany = (
    payload: SaveCompanyPayload,
    primaryRecruiter?: PrimaryRecruiterPayload | null
  ): CompanyRecord => {
    const cleanName = sanitizePlainText(payload.name);
    const id = `comp-${Date.now()}`;
    const tint = COMPANY_LOGO_TINTS[companies.length % COMPANY_LOGO_TINTS.length];
    const events: CompanyActivityEvent[] = [
      createActivityEvent(
        'Company Created',
        payload.isDraft
          ? `Saved ${cleanName} as a draft hiring partner record.`
          : `Onboarded ${cleanName} under ${payload.industry}.`
      ),
    ];

    if (payload.agreement.document) {
      events.unshift(
        createActivityEvent(
          'Agreement Updated',
          `Attached agreement document ${payload.agreement.document.fileName} (${payload.agreement.status}).`
        )
      );
    }

    const newCompany: CompanyRecord = {
      id,
      name: cleanName,
      initials: getCompanyInitials(cleanName),
      logoTint: tint,
      logoUrl: payload.logoUrl,
      website: payload.website.trim() ? normalizeWebsiteUrl(payload.website) : '',
      industry: sanitizePlainText(payload.industry),
      companyType: payload.companyType,
      description: sanitizePlainText(payload.description, { multiline: true }),
      yearEstablished: payload.yearEstablished.trim(),
      companySize: payload.companySize,
      address: {
        addressLine1: sanitizePlainText(payload.address.addressLine1),
        addressLine2: sanitizePlainText(payload.address.addressLine2),
        city: sanitizePlainText(payload.address.city),
        state: sanitizePlainText(payload.address.state),
        pinCode: payload.address.pinCode.trim(),
        country: sanitizePlainText(payload.address.country) || 'India',
      },
      partnershipStatus: payload.partnershipStatus,
      hiringRelationshipType: payload.hiringRelationshipType,
      preferredHiringRoles: payload.preferredHiringRoles.map((r) => sanitizePlainText(r)).filter(Boolean),
      hiringDepartments: payload.hiringDepartments.map((d) => sanitizePlainText(d)).filter(Boolean),
      requiredSkills: payload.requiredSkills.map((s) => sanitizePlainText(s)).filter(Boolean),
      partnershipNotes: sanitizePlainText(payload.partnershipNotes, { multiline: true }),
      currentlyHiring: payload.currentlyHiring,
      companyStatus: payload.companyStatus,
      agreement: {
        status: payload.agreement.status,
        startDate: payload.agreement.status === 'Not Available' ? '' : payload.agreement.startDate,
        endDate: payload.agreement.status === 'Not Available' ? '' : payload.agreement.endDate,
        document: payload.agreement.status === 'Not Available' ? null : payload.agreement.document,
        internalRemarks: sanitizePlainText(payload.agreement.internalRemarks, { multiline: true }),
      },
      dateAdded: COMPANIES_REFERENCE_DATE,
      lastUpdated: COMPANIES_REFERENCE_DATE,
      isDraft: payload.isDraft,
      history: events,
    };

    if (primaryRecruiter && primaryRecruiter.fullName.trim() && primaryRecruiter.officialEmail.trim()) {
      const cleanRecruiterName = sanitizePlainText(primaryRecruiter.fullName);
      const newContact: CompanyContactRecord = {
        id: `cont-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        companyId: id,
        fullName: cleanRecruiterName,
        initials: getCompanyInitials(cleanRecruiterName),
        avatarTint: COMPANY_LOGO_TINTS[(contacts.length + 1) % COMPANY_LOGO_TINTS.length],
        designation: sanitizePlainText(primaryRecruiter.designation) || 'Primary Recruiter',
        officialEmail: primaryRecruiter.officialEmail.trim().toLowerCase(),
        mobileNumber: primaryRecruiter.mobileNumber.replace(/\D/g, ''),
        alternateMobile: primaryRecruiter.alternateMobile.replace(/\D/g, ''),
        contactType: 'Primary Recruiter',
        linkedInUrl: '',
        internalNotes: 'Added during company registration.',
        status: 'Active',
        createdDate: COMPANIES_REFERENCE_DATE,
        lastUpdated: COMPANIES_REFERENCE_DATE,
      };
      setContacts((prev) => [newContact, ...prev]);
      newCompany.history.unshift(
        createActivityEvent(
          'Contact Added',
          `Assigned ${cleanRecruiterName} as Primary Recruiter.`
        )
      );
    }

    setCompanies((prev) => [newCompany, ...prev]);
    return newCompany;
  };

  const updateCompany = (
    companyId: string,
    payload: SaveCompanyPayload,
    primaryRecruiter?: PrimaryRecruiterPayload | null
  ) => {
    const cleanName = sanitizePlainText(payload.name);
    setCompanies((prev) =>
      prev.map((company) => {
        if (company.id !== companyId) return company;
        const statusChanged = company.companyStatus !== payload.companyStatus;
        const nextHistory = [
          createActivityEvent(
            statusChanged ? 'Status Changed' : 'Company Updated',
            statusChanged
              ? `Updated company details and changed status from ${company.companyStatus} to ${payload.companyStatus}.`
              : `Updated company profile and partnership details for ${cleanName}.`
          ),
          ...company.history,
        ];
        return {
          ...company,
          name: cleanName,
          initials: getCompanyInitials(cleanName),
          logoUrl: payload.logoUrl,
          website: payload.website.trim() ? normalizeWebsiteUrl(payload.website) : '',
          industry: sanitizePlainText(payload.industry),
          companyType: payload.companyType,
          description: sanitizePlainText(payload.description, { multiline: true }),
          yearEstablished: payload.yearEstablished.trim(),
          companySize: payload.companySize,
          address: {
            addressLine1: sanitizePlainText(payload.address.addressLine1),
            addressLine2: sanitizePlainText(payload.address.addressLine2),
            city: sanitizePlainText(payload.address.city),
            state: sanitizePlainText(payload.address.state),
            pinCode: payload.address.pinCode.trim(),
            country: sanitizePlainText(payload.address.country) || 'India',
          },
          partnershipStatus: payload.partnershipStatus,
          hiringRelationshipType: payload.hiringRelationshipType,
          preferredHiringRoles: payload.preferredHiringRoles.map((r) => sanitizePlainText(r)).filter(Boolean),
          hiringDepartments: payload.hiringDepartments.map((d) => sanitizePlainText(d)).filter(Boolean),
          requiredSkills: payload.requiredSkills.map((s) => sanitizePlainText(s)).filter(Boolean),
          partnershipNotes: sanitizePlainText(payload.partnershipNotes, { multiline: true }),
          currentlyHiring: payload.currentlyHiring,
          companyStatus: payload.companyStatus,
          agreement: {
            status: payload.agreement.status,
            startDate: payload.agreement.status === 'Not Available' ? '' : payload.agreement.startDate,
            endDate: payload.agreement.status === 'Not Available' ? '' : payload.agreement.endDate,
            document: payload.agreement.status === 'Not Available' ? null : payload.agreement.document,
            internalRemarks: sanitizePlainText(payload.agreement.internalRemarks, { multiline: true }),
          },
          lastUpdated: COMPANIES_REFERENCE_DATE,
          isDraft: payload.isDraft,
          history: nextHistory,
        };
      })
    );

    if (primaryRecruiter && primaryRecruiter.fullName.trim() && primaryRecruiter.officialEmail.trim()) {
      const existingPrimary = contacts.find(
        (c) => c.companyId === companyId && c.contactType === 'Primary Recruiter'
      );
      if (existingPrimary) {
        updateContact(existingPrimary.id, {
          companyId,
          fullName: primaryRecruiter.fullName,
          designation: primaryRecruiter.designation || existingPrimary.designation,
          officialEmail: primaryRecruiter.officialEmail,
          mobileNumber: primaryRecruiter.mobileNumber,
          alternateMobile: primaryRecruiter.alternateMobile,
          contactType: 'Primary Recruiter',
          linkedInUrl: existingPrimary.linkedInUrl,
          internalNotes: existingPrimary.internalNotes,
          status: existingPrimary.status,
        });
      } else {
        addContact({
          companyId,
          fullName: primaryRecruiter.fullName,
          designation: primaryRecruiter.designation || 'Primary Recruiter',
          officialEmail: primaryRecruiter.officialEmail,
          mobileNumber: primaryRecruiter.mobileNumber,
          alternateMobile: primaryRecruiter.alternateMobile,
          contactType: 'Primary Recruiter',
          linkedInUrl: '',
          internalNotes: 'Primary recruiter updated from company editor.',
          status: 'Active',
        });
      }
    }
  };

  const setCompanyStatus = (companyId: string, status: CompanyStatus) => {
    setCompanies((prev) =>
      prev.map((company) => {
        if (company.id !== companyId) return company;
        return {
          ...company,
          companyStatus: status,
          currentlyHiring: status === 'Active' ? company.currentlyHiring : false,
          lastUpdated: COMPANIES_REFERENCE_DATE,
          history: [
            createActivityEvent(
              'Status Changed',
              `Changed company status from ${company.companyStatus} to ${status}.`
            ),
            ...company.history,
          ],
        };
      })
    );
  };

  const deleteCompany = (companyId: string) => {
    setCompanies((prev) => prev.filter((c) => c.id !== companyId));
    setContacts((prev) => prev.filter((c) => c.companyId !== companyId));
  };

  const updateCompanyAgreement = (companyId: string, payload: UpdateAgreementPayload) => {
    setCompanies((prev) =>
      prev.map((company) => {
        if (company.id !== companyId) return company;
        const nextDoc =
          payload.status === 'Not Available'
            ? null
            : payload.document !== undefined
              ? payload.document
              : company.agreement.document;
        const detail = nextDoc
          ? `Updated agreement status to ${payload.status} with document ${nextDoc.fileName}.`
          : `Updated agreement status to ${payload.status} (no document attached).`;

        return {
          ...company,
          agreement: {
            status: payload.status,
            startDate: payload.status === 'Not Available' ? '' : payload.startDate,
            endDate: payload.status === 'Not Available' ? '' : payload.endDate,
            document: nextDoc,
            internalRemarks: sanitizePlainText(payload.internalRemarks, { multiline: true }),
          },
          lastUpdated: COMPANIES_REFERENCE_DATE,
          history: [createActivityEvent('Agreement Updated', detail), ...company.history],
        };
      })
    );
  };

  const removeCompanyAgreementDocument = (companyId: string) => {
    setCompanies((prev) =>
      prev.map((company) => {
        if (company.id !== companyId) return company;
        const oldName = company.agreement.document?.fileName ?? 'agreement document';
        return {
          ...company,
          agreement: {
            ...company.agreement,
            document: null,
          },
          lastUpdated: COMPANIES_REFERENCE_DATE,
          history: [
            createActivityEvent('Agreement Updated', `Removed agreement document ${oldName}.`),
            ...company.history,
          ],
        };
      })
    );
  };

  const addContact = (payload: SaveContactPayload): CompanyContactRecord => {
    const cleanName = sanitizePlainText(payload.fullName);
    const newContact: CompanyContactRecord = {
      id: `cont-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      companyId: payload.companyId,
      fullName: cleanName,
      initials: getCompanyInitials(cleanName),
      avatarTint: COMPANY_LOGO_TINTS[(contacts.length + 2) % COMPANY_LOGO_TINTS.length],
      designation: sanitizePlainText(payload.designation),
      officialEmail: payload.officialEmail.trim().toLowerCase(),
      mobileNumber: payload.mobileNumber.replace(/\D/g, ''),
      alternateMobile: payload.alternateMobile.replace(/\D/g, ''),
      contactType: payload.contactType,
      linkedInUrl: payload.linkedInUrl.trim() ? normalizeWebsiteUrl(payload.linkedInUrl) : '',
      internalNotes: sanitizePlainText(payload.internalNotes, { multiline: true }),
      status: payload.status,
      createdDate: COMPANIES_REFERENCE_DATE,
      lastUpdated: COMPANIES_REFERENCE_DATE,
    };

    setContacts((prev) => [newContact, ...prev]);
    setCompanies((prev) =>
      prev.map((company) =>
        company.id === payload.companyId
          ? {
              ...company,
              lastUpdated: COMPANIES_REFERENCE_DATE,
              history: [
                createActivityEvent(
                  'Contact Added',
                  `Added ${cleanName} (${payload.contactType}) to company contacts.`
                ),
                ...company.history,
              ],
            }
          : company
      )
    );
    return newContact;
  };

  const updateContact = (contactId: string, payload: SaveContactPayload) => {
    const cleanName = sanitizePlainText(payload.fullName);
    setContacts((prev) =>
      prev.map((contact) => {
        if (contact.id !== contactId) return contact;
        return {
          ...contact,
          companyId: payload.companyId,
          fullName: cleanName,
          initials: getCompanyInitials(cleanName),
          designation: sanitizePlainText(payload.designation),
          officialEmail: payload.officialEmail.trim().toLowerCase(),
          mobileNumber: payload.mobileNumber.replace(/\D/g, ''),
          alternateMobile: payload.alternateMobile.replace(/\D/g, ''),
          contactType: payload.contactType,
          linkedInUrl: payload.linkedInUrl.trim() ? normalizeWebsiteUrl(payload.linkedInUrl) : '',
          internalNotes: sanitizePlainText(payload.internalNotes, { multiline: true }),
          status: payload.status,
          lastUpdated: COMPANIES_REFERENCE_DATE,
        };
      })
    );
    setCompanies((prev) =>
      prev.map((company) =>
        company.id === payload.companyId
          ? {
              ...company,
              lastUpdated: COMPANIES_REFERENCE_DATE,
              history: [
                createActivityEvent(
                  'Contact Updated',
                  `Updated contact record for ${cleanName} (${payload.designation}).`
                ),
                ...company.history,
              ],
            }
          : company
      )
    );
  };

  const toggleContactStatus = (contactId: string) => {
    setContacts((prev) =>
      prev.map((contact) =>
        contact.id === contactId
          ? {
              ...contact,
              status: contact.status === 'Active' ? 'Inactive' : 'Active',
              lastUpdated: COMPANIES_REFERENCE_DATE,
            }
          : contact
      )
    );
  };

  const deleteContact = (contactId: string) => {
    const target = contacts.find((c) => c.id === contactId);
    setContacts((prev) => prev.filter((c) => c.id !== contactId));
    if (target) {
      setCompanies((prev) =>
        prev.map((company) =>
          company.id === target.companyId
            ? {
                ...company,
                lastUpdated: COMPANIES_REFERENCE_DATE,
                history: [
                  createActivityEvent(
                    'Contact Updated',
                    `Removed ${target.fullName} from company recruiter contacts.`
                  ),
                  ...company.history,
                ],
              }
            : company
        )
      );
    }
  };

  return (
    <AdminCompaniesContext.Provider
      value={{
        companies,
        contacts,
        getCompanyById,
        getContactsByCompanyId,
        addCompany,
        updateCompany,
        setCompanyStatus,
        deleteCompany,
        updateCompanyAgreement,
        removeCompanyAgreementDocument,
        addContact,
        updateContact,
        toggleContactStatus,
        deleteContact,
      }}
    >
      {children}
    </AdminCompaniesContext.Provider>
  );
}

export function useAdminCompanies() {
  const ctx = useContext(AdminCompaniesContext);
  if (!ctx) {
    throw new Error('useAdminCompanies must be used within AdminCompaniesProvider');
  }
  return ctx;
}
