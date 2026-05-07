/**
 * GoHighLevel Reporting/Analytics Tools
 * Tools for accessing reports and analytics
 */

import { GHLApiClient } from '../clients/ghl-api-client.js';

export class ReportingTools {
  constructor(private ghlClient: GHLApiClient) {}

  getToolDefinitions() {
    return [
      // Attribution Reports
      {
        name: 'get_attribution_report',
        description: 'Get attribution/source tracking report showing where leads came from',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID' },
            startDate: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
            endDate: { type: 'string', description: 'End date (YYYY-MM-DD)' },
          },
          required: ['startDate', 'endDate']
        },
        _meta: {
          labels: {
            category: "analytics",
            access: "read",
            complexity: "simple"
          }
        }
      },

      // Call Reports
      {
        name: 'get_call_reports',
        description: 'Get call activity reports including call duration, outcomes, etc.',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID' },
            startDate: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
            endDate: { type: 'string', description: 'End date (YYYY-MM-DD)' },
            userId: { type: 'string', description: 'Filter by user ID' },
            type: { type: 'string', enum: ['inbound', 'outbound', 'all'], description: 'Call type filter' },
          },
          required: ['startDate', 'endDate']
        },
        _meta: {
          labels: {
            category: "analytics",
            access: "read",
            complexity: "batch"
          }
        }
      },

      // Appointment Reports
      {
        name: 'get_appointment_reports',
        description: 'Get appointment activity reports',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID' },
            startDate: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
            endDate: { type: 'string', description: 'End date (YYYY-MM-DD)' },
            calendarId: { type: 'string', description: 'Filter by calendar ID' },
            status: { type: 'string', enum: ['booked', 'confirmed', 'showed', 'noshow', 'cancelled'], description: 'Appointment status filter' },
          },
          required: ['startDate', 'endDate']
        },
        _meta: {
          labels: {
            category: "analytics",
            access: "read",
            complexity: "simple"
          }
        }
      },

      // Pipeline/Opportunity Reports
      {
        name: 'get_pipeline_reports',
        description: 'Get pipeline/opportunity performance reports',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID' },
            pipelineId: { type: 'string', description: 'Filter by pipeline ID' },
            startDate: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
            endDate: { type: 'string', description: 'End date (YYYY-MM-DD)' },
            userId: { type: 'string', description: 'Filter by assigned user' },
          },
          required: ['startDate', 'endDate']
        },
        _meta: {
          labels: {
            category: "analytics",
            access: "read",
            complexity: "simple"
          }
        }
      },

      // Email/SMS Reports
      {
        name: 'get_email_reports',
        description: 'Get email performance reports (deliverability, opens, clicks)',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID' },
            startDate: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
            endDate: { type: 'string', description: 'End date (YYYY-MM-DD)' },
          },
          required: ['startDate', 'endDate']
        },
        _meta: {
          labels: {
            category: "analytics",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'get_sms_reports',
        description: 'Get SMS performance reports',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID' },
            startDate: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
            endDate: { type: 'string', description: 'End date (YYYY-MM-DD)' },
          },
          required: ['startDate', 'endDate']
        },
        _meta: {
          labels: {
            category: "analytics",
            access: "read",
            complexity: "simple"
          }
        }
      },

      // Funnel Reports
      {
        name: 'get_funnel_reports',
        description: 'Get funnel performance reports (page views, conversions)',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID' },
            funnelId: { type: 'string', description: 'Filter by funnel ID' },
            startDate: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
            endDate: { type: 'string', description: 'End date (YYYY-MM-DD)' },
          },
          required: ['startDate', 'endDate']
        },
        _meta: {
          labels: {
            category: "analytics",
            access: "read",
            complexity: "simple"
          }
        }
      },

      // Google/Facebook Ad Reports
      {
        name: 'get_ad_reports',
        description: 'Get advertising performance reports (Google/Facebook ads)',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID' },
            platform: { type: 'string', enum: ['google', 'facebook', 'all'], description: 'Ad platform' },
            startDate: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
            endDate: { type: 'string', description: 'End date (YYYY-MM-DD)' },
          },
          required: ['startDate', 'endDate']
        },
        _meta: {
          labels: {
            category: "analytics",
            access: "read",
            complexity: "simple"
          }
        }
      },

      // Agent Performance
      {
        name: 'get_agent_reports',
        description: 'Get agent/user performance reports',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID' },
            userId: { type: 'string', description: 'Filter by user ID' },
            startDate: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
            endDate: { type: 'string', description: 'End date (YYYY-MM-DD)' },
          },
          required: ['startDate', 'endDate']
        },
        _meta: {
          labels: {
            category: "analytics",
            access: "read",
            complexity: "simple"
          }
        }
      },

      // Dashboard Stats
      {
        name: 'get_dashboard_stats',
        description: 'Get main dashboard statistics overview',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID' },
            dateRange: { type: 'string', enum: ['today', 'yesterday', 'last7days', 'last30days', 'thisMonth', 'lastMonth', 'custom'], description: 'Date range preset' },
            startDate: { type: 'string', description: 'Start date for custom range' },
            endDate: { type: 'string', description: 'End date for custom range' }
          }
        },
        _meta: {
          labels: {
            category: "analytics",
            access: "read",
            complexity: "simple"
          }
        }
      },

      // Conversion Reports
      {
        name: 'get_conversion_reports',
        description: 'Get conversion tracking reports',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID' },
            startDate: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
            endDate: { type: 'string', description: 'End date (YYYY-MM-DD)' },
            source: { type: 'string', description: 'Filter by source' },
          },
          required: ['startDate', 'endDate']
        },
        _meta: {
          labels: {
            category: "analytics",
            access: "read",
            complexity: "simple"
          }
        }
      },

      // Revenue Reports
      {
        name: 'get_revenue_reports',
        description: 'Get revenue/payment reports',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID' },
            startDate: { type: 'string', description: 'Start date (YYYY-MM-DD)' },
            endDate: { type: 'string', description: 'End date (YYYY-MM-DD)' },
            groupBy: { type: 'string', enum: ['day', 'week', 'month'], description: 'Group results by' },
          },
          required: ['startDate', 'endDate']
        },
        _meta: {
          labels: {
            category: "analytics",
            access: "read",
            complexity: "simple"
          }
        }
      },
      // Composite: Speed-to-lead audit
      {
        name: 'ghl_speed_to_lead_audit',
        description: 'Audit how fast new leads are getting their first outbound contact. For each new contact in the date range, measures the time delta between contact creation and the first outbound SMS/email/call. Returns p50/p95 latency, distribution buckets, and a list of unassigned-too-long leads. Industry benchmark: <5min = 21x conversion lift. Most agencies promise SLAs but never audit them.',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID. Uses default if not provided.' },
            slaMinutes: { type: 'number', description: 'SLA threshold in minutes (default: 5).' },
            sampleSize: { type: 'number', description: 'Max contacts to inspect (default: 200).' }
          }
        },
        _meta: { labels: { category: 'analytics', access: 'read', complexity: 'composite' } }
      },
      // Composite: Deliverability health
      {
        name: 'get_deliverability_health',
        description: 'Composite SMS+Email deliverability health check. Rolls up recent email and SMS report data and grades it against GHL\'s known throttle thresholds (3% opt-out, 6%/10% error rates). Returns a health score (0-100), per-channel breakdown, and human-readable warnings. Use when an account starts under-delivering or before launching a big blast. Default window: last 30 days.',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID. Uses default if not provided.' },
            startDate: { type: 'string', description: 'Start date YYYY-MM-DD (default: 30 days ago).' },
            endDate: { type: 'string', description: 'End date YYYY-MM-DD (default: today).' }
          }
        },
        _meta: { labels: { category: 'analytics', access: 'read', complexity: 'composite' } }
      }
    ];
  }

  async handleToolCall(toolName: string, args: Record<string, unknown>): Promise<unknown> {
    const config = this.ghlClient.getConfig();
    const locationId = (args.locationId as string) || config.locationId;

    switch (toolName) {
      case 'get_attribution_report': {
        const params = new URLSearchParams();
        params.append('locationId', locationId);
        params.append('startDate', String(args.startDate));
        params.append('endDate', String(args.endDate));
        return this.ghlClient.makeRequest('GET', `/reporting/attribution?${params.toString()}`);
      }
      case 'get_call_reports': {
        const params = new URLSearchParams();
        params.append('locationId', locationId);
        params.append('startDate', String(args.startDate));
        params.append('endDate', String(args.endDate));
        if (args.userId) params.append('userId', String(args.userId));
        if (args.type) params.append('type', String(args.type));
        return this.ghlClient.makeRequest('GET', `/reporting/calls?${params.toString()}`);
      }
      case 'get_appointment_reports': {
        const params = new URLSearchParams();
        params.append('locationId', locationId);
        params.append('startDate', String(args.startDate));
        params.append('endDate', String(args.endDate));
        if (args.calendarId) params.append('calendarId', String(args.calendarId));
        if (args.status) params.append('status', String(args.status));
        return this.ghlClient.makeRequest('GET', `/reporting/appointments?${params.toString()}`);
      }
      case 'get_pipeline_reports': {
        const params = new URLSearchParams();
        params.append('locationId', locationId);
        params.append('startDate', String(args.startDate));
        params.append('endDate', String(args.endDate));
        if (args.pipelineId) params.append('pipelineId', String(args.pipelineId));
        if (args.userId) params.append('userId', String(args.userId));
        return this.ghlClient.makeRequest('GET', `/reporting/pipelines?${params.toString()}`);
      }
      case 'get_email_reports': {
        const params = new URLSearchParams();
        params.append('locationId', locationId);
        params.append('startDate', String(args.startDate));
        params.append('endDate', String(args.endDate));
        return this.ghlClient.makeRequest('GET', `/reporting/emails?${params.toString()}`);
      }
      case 'get_sms_reports': {
        const params = new URLSearchParams();
        params.append('locationId', locationId);
        params.append('startDate', String(args.startDate));
        params.append('endDate', String(args.endDate));
        return this.ghlClient.makeRequest('GET', `/reporting/sms?${params.toString()}`);
      }
      case 'get_funnel_reports': {
        const params = new URLSearchParams();
        params.append('locationId', locationId);
        params.append('startDate', String(args.startDate));
        params.append('endDate', String(args.endDate));
        if (args.funnelId) params.append('funnelId', String(args.funnelId));
        return this.ghlClient.makeRequest('GET', `/reporting/funnels?${params.toString()}`);
      }
      case 'get_ad_reports': {
        const params = new URLSearchParams();
        params.append('locationId', locationId);
        params.append('startDate', String(args.startDate));
        params.append('endDate', String(args.endDate));
        if (args.platform) params.append('platform', String(args.platform));
        return this.ghlClient.makeRequest('GET', `/reporting/ads?${params.toString()}`);
      }
      case 'get_agent_reports': {
        const params = new URLSearchParams();
        params.append('locationId', locationId);
        params.append('startDate', String(args.startDate));
        params.append('endDate', String(args.endDate));
        if (args.userId) params.append('userId', String(args.userId));
        return this.ghlClient.makeRequest('GET', `/reporting/agents?${params.toString()}`);
      }
      case 'get_dashboard_stats': {
        const params = new URLSearchParams();
        params.append('locationId', locationId);
        if (args.dateRange) params.append('dateRange', String(args.dateRange));
        if (args.startDate) params.append('startDate', String(args.startDate));
        if (args.endDate) params.append('endDate', String(args.endDate));
        return this.ghlClient.makeRequest('GET', `/reporting/dashboard?${params.toString()}`);
      }
      case 'get_conversion_reports': {
        const params = new URLSearchParams();
        params.append('locationId', locationId);
        params.append('startDate', String(args.startDate));
        params.append('endDate', String(args.endDate));
        if (args.source) params.append('source', String(args.source));
        return this.ghlClient.makeRequest('GET', `/reporting/conversions?${params.toString()}`);
      }
      case 'get_revenue_reports': {
        const params = new URLSearchParams();
        params.append('locationId', locationId);
        params.append('startDate', String(args.startDate));
        params.append('endDate', String(args.endDate));
        if (args.groupBy) params.append('groupBy', String(args.groupBy));
        return this.ghlClient.makeRequest('GET', `/reporting/revenue?${params.toString()}`);
      }

      case 'get_deliverability_health': {
        return this.getDeliverabilityHealth(args, locationId);
      }

      case 'ghl_speed_to_lead_audit': {
        return this.getSpeedToLeadAudit(args, locationId);
      }

      default:
        throw new Error(`Unknown tool: ${toolName}`);
    }
  }

  /**
   * Composite: speed-to-lead audit.
   */
  private async getSpeedToLeadAudit(args: any, locationId: string): Promise<any> {
    const slaMinutes = args.slaMinutes || 5;
    const sampleSize = Math.min(args.sampleSize || 200, 1000);
    const contactsResp: any = await this.ghlClient.searchContacts({
      locationId,
      limit: Math.min(100, sampleSize)
    } as any);
    if (!contactsResp.success) {
      throw new Error(`Failed to fetch contacts: ${contactsResp.error?.message || 'unknown'}`);
    }
    const data: any = contactsResp.data || {};
    const contacts: any[] = (data.contacts || []).slice(0, sampleSize);
    if (contacts.length === 0) {
      return { success: true, sampled: 0, message: 'No contacts found in window.' };
    }
    const latencies: any[] = [];
    const breaches: any[] = [];
    let neverContacted = 0;
    let processed = 0;
    for (const c of contacts) {
      processed++;
      const created = c.dateAdded || c.createdAt;
      if (!created) continue;
      const createdMs = new Date(created).getTime();
      try {
        const convResp: any = await this.ghlClient.searchConversations({
          locationId,
          contactId: c.id,
          limit: 5,
          status: 'all'
        } as any);
        const convs = (convResp?.data?.conversations) || [];
        let firstOutbound: number | null = null;
        for (const conv of convs) {
          const ts = conv.lastMessageDate || conv.lastOutboundMessageDate;
          if (!ts) continue;
          const t = new Date(ts).getTime();
          if (firstOutbound === null || t < firstOutbound) firstOutbound = t;
        }
        if (firstOutbound === null) {
          neverContacted++;
          continue;
        }
        const latencyMin = Math.max(0, (firstOutbound - createdMs) / 60000);
        latencies.push({ contactId: c.id, name: c.contactName, latencyMin });
        if (latencyMin > slaMinutes) {
          breaches.push({ contactId: c.id, name: c.contactName, latencyMin: +latencyMin.toFixed(1) });
        }
      } catch (e) {
        continue;
      }
    }
    latencies.sort((a, b) => a.latencyMin - b.latencyMin);
    const p = (pct: number) => latencies.length === 0 ? null : +latencies[Math.min(latencies.length - 1, Math.floor(latencies.length * pct))].latencyMin.toFixed(1);
    const buckets: any = { 'lt5min': 0, '5_30min': 0, '30_60min': 0, '1_24h': 0, 'gt24h': 0 };
    for (const l of latencies) {
      if (l.latencyMin < 5) buckets.lt5min++;
      else if (l.latencyMin < 30) buckets['5_30min']++;
      else if (l.latencyMin < 60) buckets['30_60min']++;
      else if (l.latencyMin < 1440) buckets['1_24h']++;
      else buckets.gt24h++;
    }
    const breachRate = latencies.length > 0 ? +(breaches.length / latencies.length * 100).toFixed(1) : 0;
    return {
      success: true,
      sampled: processed,
      contacted: latencies.length,
      neverContacted,
      slaMinutes,
      slaBreaches: breaches.length,
      slaBreachRate: breachRate,
      latency: {
        p50Minutes: p(0.5),
        p95Minutes: p(0.95),
        avgMinutes: latencies.length > 0 ? +(latencies.reduce((s, l) => s + l.latencyMin, 0) / latencies.length).toFixed(1) : null
      },
      distribution: buckets,
      slowestContacts: breaches.sort((a, b) => b.latencyMin - a.latencyMin).slice(0, 10),
      message: `Audited ${processed} contacts. ${neverContacted} never contacted. ${breaches.length}/${latencies.length} (${breachRate}%) breached the ${slaMinutes}-minute SLA. p50: ${p(0.5)}min, p95: ${p(0.95)}min.`
    };
  }

  /**
   * Composite: pull email + sms reports, grade against GHL throttle thresholds.
   */
  private async getDeliverabilityHealth(args: any, locationId: string): Promise<any> {
    const today = new Date();
    const defaultStart = new Date(today.getTime() - 30 * 86400000);
    const fmt = (d: Date) => d.toISOString().slice(0, 10);
    const startDate = String(args.startDate || fmt(defaultStart));
    const endDate = String(args.endDate || fmt(today));
    const qp = new URLSearchParams();
    qp.append('locationId', locationId);
    qp.append('startDate', startDate);
    qp.append('endDate', endDate);

    const channels: any = {};
    const warnings: string[] = [];
    const recommendations: string[] = [];
    let score = 100;

    // Email
    try {
      const emailResp: any = await this.ghlClient.makeRequest('GET', `/reporting/emails?${qp.toString()}`);
      const e = (emailResp?.data || emailResp || {}) as any;
      const sent = e.sent || e.total || e.delivered || 0;
      const delivered = e.delivered || 0;
      const bounced = e.bounced || e.bounces || 0;
      const opened = e.opened || e.opens || 0;
      const clicked = e.clicked || e.clicks || 0;
      const complaints = e.complaints || e.spam || 0;
      const unsubscribed = e.unsubscribed || e.unsubscribes || 0;
      const bounceRate = sent > 0 ? bounced / sent : 0;
      const complaintRate = sent > 0 ? complaints / sent : 0;
      const openRate = delivered > 0 ? opened / delivered : 0;
      const clickRate = delivered > 0 ? clicked / delivered : 0;
      channels.email = {
        sent, delivered, bounced, opened, clicked, complaints, unsubscribed,
        bounceRate: +(bounceRate * 100).toFixed(2),
        complaintRate: +(complaintRate * 100).toFixed(3),
        openRate: +(openRate * 100).toFixed(2),
        clickRate: +(clickRate * 100).toFixed(2)
      };
      if (bounceRate > 0.05) { warnings.push(`Email bounce rate ${(bounceRate * 100).toFixed(1)}% > 5% (sender reputation risk)`); score -= 25; }
      else if (bounceRate > 0.02) { warnings.push(`Email bounce rate ${(bounceRate * 100).toFixed(1)}% > 2% (watch list)`); score -= 10; }
      if (complaintRate > 0.001) { warnings.push(`Email complaint rate ${(complaintRate * 100).toFixed(2)}% > 0.1% (will trigger ISP throttling)`); score -= 25; }
      if (sent > 0 && openRate < 0.1) { recommendations.push('Email open rate is below 10% — consider list cleanup or subject-line testing.'); }
    } catch (err: any) {
      channels.email = { error: err?.message || 'unavailable' };
    }

    // SMS
    try {
      const smsResp: any = await this.ghlClient.makeRequest('GET', `/reporting/sms?${qp.toString()}`);
      const s = (smsResp?.data || smsResp || {}) as any;
      const sent = s.sent || s.total || 0;
      const delivered = s.delivered || 0;
      const failed = s.failed || s.errors || 0;
      const optedOut = s.optedOut || s.optOuts || s.unsubscribed || 0;
      const errorRate = sent > 0 ? failed / sent : 0;
      const optOutRate = sent > 0 ? optedOut / sent : 0;
      channels.sms = {
        sent, delivered, failed, optedOut,
        errorRate: +(errorRate * 100).toFixed(2),
        optOutRate: +(optOutRate * 100).toFixed(2)
      };
      if (optOutRate > 0.03) { warnings.push(`SMS opt-out rate ${(optOutRate * 100).toFixed(1)}% > 3% (GHL will throttle account)`); score -= 25; }
      else if (optOutRate > 0.02) { warnings.push(`SMS opt-out rate ${(optOutRate * 100).toFixed(1)}% > 2% (watch list)`); score -= 10; }
      if (errorRate > 0.10) { warnings.push(`SMS error rate ${(errorRate * 100).toFixed(1)}% > 10% (GHL will throttle account)`); score -= 25; }
      else if (errorRate > 0.06) { warnings.push(`SMS error rate ${(errorRate * 100).toFixed(1)}% > 6% (GHL will warn at this level)`); score -= 10; }
    } catch (err: any) {
      channels.sms = { error: err?.message || 'unavailable' };
    }

    score = Math.max(0, score);
    const status = score >= 90 ? 'healthy' : score >= 70 ? 'watch' : score >= 50 ? 'at_risk' : 'critical';

    return {
      success: true,
      window: { startDate, endDate },
      healthScore: score,
      status,
      channels,
      warnings,
      recommendations,
      thresholds: {
        sms_optOut_throttle: 0.03,
        sms_error_throttle: 0.10,
        sms_error_warn: 0.06,
        email_bounce_warn: 0.02,
        email_bounce_risk: 0.05,
        email_complaint_throttle: 0.001
      },
      message: `Deliverability score: ${score}/100 (${status}). ${warnings.length} warning${warnings.length === 1 ? '' : 's'}.`
    };
  }
}
