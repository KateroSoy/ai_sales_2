"use client";

import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  Lead,
  Message,
  Reply,
  Activity,
  Campaign,
  Settings,
  Toast,
  LeadStatus,
  MessageStatus,
  ReplyClassification,
  User,
} from "@/types";
import {
  buildLeads,
  buildMessages,
  buildReplies,
  buildActivities,
  buildCampaigns,
  defaultSettings,
  USERS,
  CURRENT_USER,
} from "@/lib/mock-data";
import { uid, daysFromNow } from "@/lib/utils";

const STORAGE_KEY = "tokofile-sales-os-v1";
const AUTH_KEY = "tokofile-auth-v1";

interface PersistShape {
  leads: Lead[];
  messages: Message[];
  replies: Reply[];
  activities: Activity[];
  campaigns: Campaign[];
  settings: Settings;
}

function freshState(): PersistShape {
  const leads = buildLeads();
  return {
    leads,
    messages: buildMessages(leads),
    replies: buildReplies(leads),
    activities: buildActivities(leads),
    campaigns: buildCampaigns(),
    settings: defaultSettings(),
  };
}

interface AppContextValue extends PersistShape {
  users: User[];
  currentUser: User;
  authed: boolean;
  // auth
  login: (email: string, password: string) => boolean;
  logout: () => void;
  // leads
  addLeads: (leads: Lead[]) => void;
  updateLead: (id: string, patch: Partial<Lead>) => void;
  setLeadStatus: (id: string, status: LeadStatus) => void;
  bulkSetStatus: (ids: string[], status: LeadStatus) => void;
  bulkAssignOwner: (ids: string[], owner: string) => void;
  scheduleFollowUp: (id: string, days: number) => void;
  // messages
  addMessage: (msg: Message) => void;
  updateMessage: (id: string, patch: Partial<Message>) => void;
  setMessageStatus: (id: string, status: MessageStatus) => void;
  simulateSend: (id: string) => void;
  // replies
  classifyReplyAction: (id: string, classification: ReplyClassification, sentiment: Reply["sentiment"], suggested: string) => void;
  markReplyRead: (id: string) => void;
  // activity
  addActivity: (leadId: string, type: Activity["type"], description: string) => void;
  // settings
  updateSettings: (patch: Partial<Settings>) => void;
  // demo data
  resetDemoData: () => void;
  generateMoreLeads: () => void;
  generateMockReplies: () => void;
  clearQueue: () => void;
  // toasts
  toasts: Toast[];
  toast: (t: Omit<Toast, "id">) => void;
  dismissToast: (id: string) => void;
  // helpers
  leadById: (id: string) => Lead | undefined;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistShape>(() => freshState());
  const [authed, setAuthed] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const skipPersist = useRef(true);

  // hydrate from localStorage on mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setState(JSON.parse(raw));
      setAuthed(localStorage.getItem(AUTH_KEY) === "1");
    } catch {
      // ignore
    }
    setHydrated(true);
  }, []);

  // persist
  useEffect(() => {
    if (!hydrated) return;
    if (skipPersist.current) {
      skipPersist.current = false;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state, hydrated]);

  function toast(t: Omit<Toast, "id">) {
    const id = uid("toast");
    setToasts((prev) => [...prev, { ...t, id }]);
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 4200);
  }
  function dismissToast(id: string) {
    setToasts((prev) => prev.filter((x) => x.id !== id));
  }

  function pushActivity(prev: PersistShape, leadId: string, type: Activity["type"], description: string): Activity[] {
    return [
      { id: uid("act"), leadId, type, description, createdAt: new Date().toISOString() },
      ...prev.activities,
    ];
  }

  const value: AppContextValue = {
    ...state,
    users: USERS,
    currentUser: CURRENT_USER,
    authed,
    login(email, password) {
      const ok = email.trim().toLowerCase() === "demo@tokofile.ai" && password === "demo123";
      if (ok) {
        setAuthed(true);
        try {
          localStorage.setItem(AUTH_KEY, "1");
        } catch {}
      }
      return ok;
    },
    logout() {
      setAuthed(false);
      try {
        localStorage.removeItem(AUTH_KEY);
      } catch {}
    },
    addLeads(leads) {
      setState((prev) => ({
        ...prev,
        leads: [...leads, ...prev.leads],
        activities: leads.reduce(
          (acc, l) => pushActivityRaw(acc, l.id, "lead_added", `Lead baru ${l.companyName} ditambahkan ke CRM`),
          prev.activities,
        ),
      }));
    },
    updateLead(id, patch) {
      setState((prev) => ({
        ...prev,
        leads: prev.leads.map((l) => (l.id === id ? { ...l, ...patch, updatedAt: new Date().toISOString() } : l)),
      }));
    },
    setLeadStatus(id, status) {
      setState((prev) => {
        const lead = prev.leads.find((l) => l.id === id);
        return {
          ...prev,
          leads: prev.leads.map((l) =>
            l.id === id ? { ...l, status, updatedAt: new Date().toISOString() } : l,
          ),
          activities: pushActivity(prev, id, "status_change", `Lead ${lead?.companyName ?? ""} dipindahkan ke ${status}`),
        };
      });
    },
    bulkSetStatus(ids, status) {
      setState((prev) => ({
        ...prev,
        leads: prev.leads.map((l) =>
          ids.includes(l.id) ? { ...l, status, updatedAt: new Date().toISOString() } : l,
        ),
      }));
    },
    bulkAssignOwner(ids, owner) {
      setState((prev) => ({
        ...prev,
        leads: prev.leads.map((l) => (ids.includes(l.id) ? { ...l, owner } : l)),
      }));
    },
    scheduleFollowUp(id, days) {
      setState((prev) => {
        const lead = prev.leads.find((l) => l.id === id);
        return {
          ...prev,
          leads: prev.leads.map((l) =>
            l.id === id ? { ...l, nextFollowUpAt: daysFromNow(days) } : l,
          ),
          activities: pushActivity(prev, id, "follow_up", `Follow-up dijadwalkan H+${days} untuk ${lead?.companyName ?? ""}`),
        };
      });
    },
    addMessage(msg) {
      setState((prev) => ({
        ...prev,
        messages: [msg, ...prev.messages],
        activities: pushActivity(
          prev,
          msg.leadId,
          "message_generated",
          `AI generated pesan ${msg.channel} untuk ${prev.leads.find((l) => l.id === msg.leadId)?.companyName ?? ""}`,
        ),
      }));
    },
    updateMessage(id, patch) {
      setState((prev) => ({
        ...prev,
        messages: prev.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
    },
    setMessageStatus(id, status) {
      setState((prev) => {
        const msg = prev.messages.find((m) => m.id === id);
        const extra: Partial<Message> =
          status === "Approved" ? { approvedAt: new Date().toISOString() } : {};
        let activities = prev.activities;
        if (status === "Approved" && msg) {
          activities = pushActivity(prev, msg.leadId, "message_approved", `Pesan untuk ${prev.leads.find((l) => l.id === msg.leadId)?.companyName ?? ""} disetujui`);
        }
        return {
          ...prev,
          messages: prev.messages.map((m) => (m.id === id ? { ...m, status, ...extra } : m)),
          activities,
        };
      });
    },
    simulateSend(id) {
      setState((prev) => {
        const msg = prev.messages.find((m) => m.id === id);
        if (!msg) return prev;
        const newLeadStatus: LeadStatus = msg.channel === "Email" ? "Email Sent" : "WhatsApp Sent";
        const company = prev.leads.find((l) => l.id === msg.leadId)?.companyName ?? "";
        let activities = pushActivity(
          prev,
          msg.leadId,
          "message_sent",
          `Pesan ${msg.channel} disimulasikan terkirim ke ${company}`,
        );
        activities = [
          { id: uid("act"), leadId: msg.leadId, type: "status_change", description: `Lead ${company} dipindahkan ke ${newLeadStatus}`, createdAt: new Date().toISOString() },
          ...activities,
        ];
        return {
          ...prev,
          messages: prev.messages.map((m) =>
            m.id === id ? { ...m, status: "Simulated Sent", sentAt: new Date().toISOString() } : m,
          ),
          leads: prev.leads.map((l) =>
            l.id === msg.leadId
              ? {
                  ...l,
                  status: l.status === "New" || l.status === "Qualified" ? newLeadStatus : l.status,
                  lastContactAt: new Date().toISOString(),
                  nextFollowUpAt: daysFromNow(3),
                  updatedAt: new Date().toISOString(),
                }
              : l,
          ),
          activities,
        };
      });
    },
    classifyReplyAction(id, classification, sentiment, suggested) {
      setState((prev) => {
        const reply = prev.replies.find((r) => r.id === id);
        return {
          ...prev,
          replies: prev.replies.map((r) =>
            r.id === id ? { ...r, classification, sentiment, suggestedResponse: suggested, read: true } : r,
          ),
          activities: reply
            ? pushActivity(prev, reply.leadId, "reply_classified", `Reply dari ${prev.leads.find((l) => l.id === reply.leadId)?.companyName ?? ""} diklasifikasikan sebagai ${classification}`)
            : prev.activities,
        };
      });
    },
    markReplyRead(id) {
      setState((prev) => ({
        ...prev,
        replies: prev.replies.map((r) => (r.id === id ? { ...r, read: true } : r)),
      }));
    },
    addActivity(leadId, type, description) {
      setState((prev) => ({ ...prev, activities: pushActivity(prev, leadId, type, description) }));
    },
    updateSettings(patch) {
      setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    },
    resetDemoData() {
      skipPersist.current = false;
      setState(freshState());
    },
    generateMoreLeads() {
      setState((prev) => {
        const extra = buildLeads()
          .slice(0, 8)
          .map((l, i) => ({ ...l, id: uid("lead"), companyName: `${l.companyName} ${i + 1}`, createdAt: new Date().toISOString() }));
        return { ...prev, leads: [...extra, ...prev.leads] };
      });
    },
    generateMockReplies() {
      setState((prev) => {
        const more = buildReplies(prev.leads).map((r) => ({ ...r, id: uid("reply"), read: false, createdAt: new Date().toISOString() }));
        return { ...prev, replies: [...more, ...prev.replies] };
      });
    },
    clearQueue() {
      setState((prev) => ({
        ...prev,
        messages: prev.messages.filter(
          (m) => !["Draft", "Waiting Approval", "Approved"].includes(m.status),
        ),
      }));
    },
    toasts,
    toast,
    dismissToast,
    leadById(id) {
      return state.leads.find((l) => l.id === id);
    },
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

// raw helper usable outside the closure (no toast access)
function pushActivityRaw(activities: Activity[], leadId: string, type: Activity["type"], description: string): Activity[] {
  return [{ id: uid("act"), leadId, type, description, createdAt: new Date().toISOString() }, ...activities];
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
