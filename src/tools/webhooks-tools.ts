/**
 * GoHighLevel Webhooks Tools
 * Tools for managing webhooks and event subscriptions
 */

import { GHLApiClient } from '../clients/ghl-api-client.js';

export class WebhooksTools {
  constructor(private ghlClient: GHLApiClient) {}

  getToolDefinitions() {
    return [
      {
        name: 'get_webhooks',
        description: 'Get all webhooks for a location',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID' }
          }
        },
        _meta: {
          labels: {
            category: "webhooks",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'get_webhook',
        description: 'Get a specific webhook by ID',
        inputSchema: {
          type: 'object',
          properties: {
            webhookId: { type: 'string', description: 'Webhook ID' },
            locationId: { type: 'string', description: 'Location ID' },
          },
          required: ['webhookId']
        },
        _meta: {
          labels: {
            category: "webhooks",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'create_webhook',
        description: 'Create a new webhook subscription',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: { type: 'string', description: 'Location ID' },
            name: { type: 'string', description: 'Webhook name' },
            url: { type: 'string', description: 'Webhook URL to receive events' },
            events: { 
              type: 'array', 
              items: { type: 'string' },
              description: 'Events to subscribe to (e.g., contact.created, opportunity.updated)'
            },
            secret: { type: 'string', description: 'Secret key for webhook signature verification' },
          },
          required: ['name', 'url', 'events']
        },
        _meta: {
          labels: {
            category: "webhooks",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'update_webhook',
        description: 'Update a webhook',
        inputSchema: {
          type: 'object',
          properties: {
            webhookId: { type: 'string', description: 'Webhook ID' },
            locationId: { type: 'string', description: 'Location ID' },
            name: { type: 'string', description: 'Webhook name' },
            url: { type: 'string', description: 'Webhook URL' },
            events: { 
              type: 'array', 
              items: { type: 'string' },
              description: 'Events to subscribe to'
            },
            active: { type: 'boolean', description: 'Whether webhook is active' },
          },
          required: ['webhookId']
        },
        _meta: {
          labels: {
            category: "webhooks",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'delete_webhook',
        description: 'Delete a webhook',
        inputSchema: {
          type: 'object',
          properties: {
            webhookId: { type: 'string', description: 'Webhook ID' },
            locationId: { type: 'string', description: 'Location ID' },
          },
          required: ['webhookId']
        },
        _meta: {
          labels: {
            category: "webhooks",
            access: "delete",
            complexity: "simple"
          }
        }
      },
      {
        name: 'get_webhook_events',
        description: 'Get list of all available webhook event types',
        inputSchema: {
          type: 'object',
          properties: {}
        },
        _meta: {
          labels: {
            category: "webhooks",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'get_webhook_logs',
        description: 'Get webhook delivery logs/history',
        inputSchema: {
          type: 'object',
          properties: {
            webhookId: { type: 'string', description: 'Webhook ID' },
            locationId: { type: 'string', description: 'Location ID' },
            limit: { type: 'number', description: 'Max results' },
            offset: { type: 'number', description: 'Pagination offset' },
            status: { type: 'string', enum: ['success', 'failed', 'pending'], description: 'Filter by delivery status' },
          },
          required: ['webhookId']
        },
        _meta: {
          labels: {
            category: "webhooks",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'retry_webhook',
        description: 'Retry a failed webhook delivery',
        inputSchema: {
          type: 'object',
          properties: {
            webhookId: { type: 'string', description: 'Webhook ID' },
            logId: { type: 'string', description: 'Webhook log entry ID to retry' },
            locationId: { type: 'string', description: 'Location ID' },
          },
          required: ['webhookId', 'logId']
        },
        _meta: {
          labels: {
            category: "webhooks",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'test_webhook',
        description: 'Send a test event to a webhook',
        inputSchema: {
          type: 'object',
          properties: {
            webhookId: { type: 'string', description: 'Webhook ID' },
            locationId: { type: 'string', description: 'Location ID' },
            eventType: { type: 'string', description: 'Event type to test' },
          },
          required: ['webhookId', 'eventType']
        },
        _meta: {
          labels: {
            category: "webhooks",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'verify_webhook_signature',
        description: 'Verify a GoHighLevel webhook payload signature. Supports both Ed25519 (X-WH-Signature-V2 — required after July 2026) and the legacy RSA scheme (X-WH-Signature — deprecated). Pass the raw request body as a string and the signature header. Returns `{ valid, scheme, error? }`. Critical for any production webhook handler since GHL is rotating to Ed25519 — signatures will start failing on legacy verifiers in Q3 2026.',
        inputSchema: {
          type: 'object',
          properties: {
            payload: { type: 'string', description: 'The raw webhook request body (string, exactly as received).' },
            signature: { type: 'string', description: 'The signature header value (X-WH-Signature-V2 for Ed25519, X-WH-Signature for RSA).' },
            scheme: { type: 'string', enum: ['ed25519', 'rsa', 'auto'], description: 'Which scheme to verify with. Default "auto".' },
            publicKey: { type: 'string', description: 'Optional: override the GHL public key (PEM-encoded).' }
          },
          required: ['payload', 'signature']
        },
        _meta: { labels: { category: 'webhooks', access: 'read', complexity: 'composite' } }
      }
    ];
  }

  async handleToolCall(toolName: string, args: Record<string, unknown>): Promise<unknown> {
    const config = this.ghlClient.getConfig();
    const locationId = (args.locationId as string) || config.locationId;

    switch (toolName) {
      case 'get_webhooks': {
        return this.ghlClient.makeRequest('GET', `/webhooks/?locationId=${locationId}`);
      }
      case 'get_webhook': {
        return this.ghlClient.makeRequest('GET', `/webhooks/${args.webhookId}?locationId=${locationId}`);
      }
      case 'create_webhook': {
        return this.ghlClient.makeRequest('POST', `/webhooks/`, {
          locationId,
          name: args.name,
          url: args.url,
          events: args.events,
          secret: args.secret
        });
      }
      case 'update_webhook': {
        const body: Record<string, unknown> = { locationId };
        if (args.name) body.name = args.name;
        if (args.url) body.url = args.url;
        if (args.events) body.events = args.events;
        if (args.active !== undefined) body.active = args.active;
        return this.ghlClient.makeRequest('PUT', `/webhooks/${args.webhookId}`, body);
      }
      case 'delete_webhook': {
        return this.ghlClient.makeRequest('DELETE', `/webhooks/${args.webhookId}?locationId=${locationId}`);
      }
      case 'get_webhook_events': {
        return this.ghlClient.makeRequest('GET', `/webhooks/events`);
      }
      case 'get_webhook_logs': {
        const params = new URLSearchParams();
        params.append('locationId', locationId);
        if (args.limit) params.append('limit', String(args.limit));
        if (args.offset) params.append('offset', String(args.offset));
        if (args.status) params.append('status', String(args.status));
        return this.ghlClient.makeRequest('GET', `/webhooks/${args.webhookId}/logs?${params.toString()}`);
      }
      case 'retry_webhook': {
        return this.ghlClient.makeRequest('POST', `/webhooks/${args.webhookId}/logs/${args.logId}/retry`, { locationId });
      }
      case 'test_webhook': {
        return this.ghlClient.makeRequest('POST', `/webhooks/${args.webhookId}/test`, {
          locationId,
          eventType: args.eventType
        });
      }

      case 'verify_webhook_signature': {
        return this.verifyWebhookSignature(args);
      }

      default:
        throw new Error(`Unknown tool: ${toolName}`);
    }
  }

  /**
   * Verify webhook signature. Supports Ed25519 (post-July-2026) and legacy RSA.
   */
  private async verifyWebhookSignature(args: any): Promise<any> {
    const crypto = require('crypto');
    if (!args || !args.payload || !args.signature) {
      return { valid: false, scheme: null, error: 'payload and signature are required' };
    }
    const scheme = (args.scheme || 'auto').toLowerCase();
    const DEFAULT_GHL_RSA_PUBLIC_KEY = '-----BEGIN PUBLIC KEY-----\n' +
      'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAokvo/r9tVgcfZ5DysOSC\n' +
      'Frm602qYV0MaAiNnX9O8KxMbiyRKWeL9JpCpVpt4XHIcBOK4u3cLSqJGOLaPuXw6\n' +
      'dO0t6Q/ZVdAV5Phz+ZtzPL16iCGeK9po6D6JHBpbi989mmzMryUnQJezlYJ3DVfB\n' +
      'csedpinheNnyYeFiG3QUMe2tGDapSXFE6IRyJ5VrL5Y/BTUOmU3Mgmp+NxNQE4Z2\n' +
      'NlHxL/yslG5rfXnExr3uxa6oeLvYLb4WIo72VPVD2EgtVf4z7AtHt2lfpA+DqL3O\n' +
      'gKyfFJYx8lKcbTMzJsi5Wgvr2hKlw/zLYNX4YfNo1DYAU8NOPfWJ9MWPC4MQOH4G\n' +
      'tQIDAQAB\n' +
      '-----END PUBLIC KEY-----\n';
    const tryRsa = () => {
      try {
        const verifier = crypto.createVerify('SHA256');
        verifier.update(String(args.payload));
        verifier.end();
        const key = args.publicKey || DEFAULT_GHL_RSA_PUBLIC_KEY;
        const valid = verifier.verify(key, String(args.signature), 'base64');
        return { valid, scheme: 'rsa' };
      } catch (e: any) {
        return { valid: false, scheme: 'rsa', error: e?.message || String(e) };
      }
    };
    const tryEd25519 = () => {
      try {
        if (!args.publicKey) {
          return { valid: false, scheme: 'ed25519', error: 'Ed25519 verification requires `publicKey` arg until GHL publishes the official key constant.' };
        }
        const sigBuf = Buffer.from(String(args.signature), 'base64');
        const payloadBuf = Buffer.from(String(args.payload), 'utf8');
        const valid = crypto.verify(null, payloadBuf, args.publicKey, sigBuf);
        return { valid, scheme: 'ed25519' };
      } catch (e: any) {
        return { valid: false, scheme: 'ed25519', error: e?.message || String(e) };
      }
    };
    if (scheme === 'rsa') return tryRsa();
    if (scheme === 'ed25519') return tryEd25519();
    const ed = tryEd25519();
    if (ed.valid) return ed;
    const rsa = tryRsa();
    if (rsa.valid) return rsa;
    return { valid: false, scheme: null, error: `Both Ed25519 and RSA verification failed. RSA: ${rsa.error || 'invalid signature'}. Ed25519: ${ed.error || 'invalid signature'}.` };
  }
}
