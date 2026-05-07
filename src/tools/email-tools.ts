/**
 * MCP Email Tools for GoHighLevel Integration
 * Exposes email campaign and template management capabilities to the MCP server
 */

import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { GHLApiClient } from '../clients/ghl-api-client.js';
import {
  MCPGetEmailCampaignsParams,
  MCPCreateEmailTemplateParams,
  MCPGetEmailTemplatesParams,
  MCPUpdateEmailTemplateParams,
  MCPDeleteEmailTemplateParams,
  GHLEmailCampaign,
  GHLEmailTemplate
} from '../types/ghl-types.js';

/**
 * Email Tools Class
 * Implements MCP tools for email campaigns and templates
 */
export class EmailTools {
  constructor(private ghlClient: GHLApiClient) {}

  /**
   * Get all email tool definitions for MCP server
   */
  getToolDefinitions(): Tool[] {
    return [
      {
        name: 'get_email_campaigns',
        description: 'Get a list of email campaigns from GoHighLevel.',
        inputSchema: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              description: 'Filter campaigns by status.',
              enum: ['active', 'pause', 'complete', 'cancelled', 'retry', 'draft', 'resend-scheduled'],
              default: 'active'
            },
            limit: {
              type: 'number',
              description: 'Maximum number of campaigns to return.',
              default: 10
            },
            offset: {
              type: 'number',
              description: 'Number of campaigns to skip for pagination.',
              default: 0
            }
          }
        },
        _meta: {
          labels: {
            category: "email",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'create_email_template',
        description: 'Create a new email template in GoHighLevel.',
        inputSchema: {
          type: 'object',
          properties: {
            title: {
              type: 'string',
              description: 'Title of the new template.'
            },
            html: {
              type: 'string',
              description: 'HTML content of the template.'
            },
            isPlainText: {
              type: 'boolean',
              description: 'Whether the template is plain text.',
              default: false
            },
          },
          required: ['title', 'html']
        },
        _meta: {
          labels: {
            category: "email",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'get_email_templates',
        description: 'Get a list of email templates from GoHighLevel.',
        inputSchema: {
          type: 'object',
          properties: {
            limit: {
              type: 'number',
              description: 'Maximum number of templates to return.',
              default: 10
            },
            offset: {
              type: 'number',
              description: 'Number of templates to skip for pagination.',
              default: 0
            }
          }
        },
        _meta: {
          labels: {
            category: "email",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'update_email_template',
        description: 'Update an existing email template in GoHighLevel.',
        inputSchema: {
          type: 'object',
          properties: {
            templateId: {
              type: 'string',
              description: 'The ID of the template to update.'
            },
            html: {
              type: 'string',
              description: 'The updated HTML content of the template.'
            },
            previewText: {
              type: 'string',
              description: 'The updated preview text for the template.'
            },
          },
          required: ['templateId', 'html']
        },
        _meta: {
          labels: {
            category: "email",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'delete_email_template',
        description: 'Delete an email template from GoHighLevel.',
        inputSchema: {
          type: 'object',
          properties: {
            templateId: {
              type: 'string',
              description: 'The ID of the template to delete.'
            },
          },
          required: ['templateId']
        },
        _meta: {
          labels: {
            category: "email",
            access: "delete",
            complexity: "simple"
          }
        }
      },
      {
        name: 'clone_email_template',
        description: 'Clone an existing email template under a new title. Fetches the source template, creates a new one with the same HTML content. Returns the new template ID.',
        inputSchema: {
          type: 'object',
          properties: {
            sourceTemplateId: {
              type: 'string',
              description: 'The ID of the template to clone'
            },
            newTitle: {
              type: 'string',
              description: 'Title for the new (cloned) template'
            }
          },
          required: ['sourceTemplateId', 'newTitle']
        },
        _meta: { labels: { category: "email", access: "write", complexity: "composite" } }
      }
    ];
  }

  /**
   * Execute email tool based on tool name and arguments
   */
  async executeTool(name: string, args: any): Promise<any> {
    switch (name) {
      case 'get_email_campaigns':
        return this.getEmailCampaigns(args as MCPGetEmailCampaignsParams);
      case 'create_email_template':
        return this.createEmailTemplate(args as MCPCreateEmailTemplateParams);
      case 'get_email_templates':
        return this.getEmailTemplates(args as MCPGetEmailTemplatesParams);
      case 'update_email_template':
        return this.updateEmailTemplate(args as MCPUpdateEmailTemplateParams);
      case 'delete_email_template':
        return this.deleteEmailTemplate(args as MCPDeleteEmailTemplateParams);
      case 'clone_email_template':
        return this.cloneEmailTemplate(args as { sourceTemplateId: string; newTitle: string });
      default:
        throw new Error(`Unknown email tool: ${name}`);
    }
  }

  /**
   * Clone an existing email template under a new title.
   * Fetches HTML from preview URL of source template, creates a new one.
   */
  private async cloneEmailTemplate(params: { sourceTemplateId: string; newTitle: string }): Promise<{ success: boolean; templateId: string; message: string }> {
    if (!params.sourceTemplateId || !params.newTitle) {
      throw new Error('clone_email_template requires sourceTemplateId and newTitle');
    }

    // Fetch all templates and find the source by ID (no direct fetch-by-id endpoint)
    const allResp = await this.ghlClient.getEmailTemplates({ limit: 200, offset: 0 } as any);
    if (!allResp.success || !allResp.data) {
      throw new Error('Failed to fetch templates list to clone from');
    }
    const data: any = allResp.data;
    const list: any[] = Array.isArray(data) ? data : (data.builders || data.templates || []);
    const source = list.find((t: any) => t.id === params.sourceTemplateId);
    if (!source) {
      throw new Error(`Source template ${params.sourceTemplateId} not found`);
    }
    if (!source.previewUrl) {
      throw new Error('Source template has no previewUrl — cannot clone its HTML');
    }

    // Fetch the rendered HTML from the preview URL
    let html: string;
    try {
      const fetchResp = await fetch(source.previewUrl);
      if (!fetchResp.ok) {
        throw new Error(`Failed to fetch source HTML: ${fetchResp.status}`);
      }
      html = await fetchResp.text();
    } catch (err) {
      throw new Error(`Failed to fetch source template HTML: ${err}`);
    }

    // Create the new template with the cloned HTML
    const createResp = await this.ghlClient.createEmailTemplate({
      title: params.newTitle,
      html,
      isPlainText: false
    } as any);
    if (!createResp.success || !createResp.data) {
      throw new Error(createResp.error?.message || 'Failed to create cloned template');
    }
    const newId = (createResp.data as any).id || (createResp.data as any).redirect;

    return {
      success: true,
      templateId: newId,
      message: `Cloned template "${source.name}" → "${params.newTitle}" (new ID: ${newId})`
    };
  }

  private async getEmailCampaigns(params: MCPGetEmailCampaignsParams): Promise<{ success: boolean; campaigns: GHLEmailCampaign[]; total: number; message: string }> {
    try {
      const response = await this.ghlClient.getEmailCampaigns(params);
      if (!response.success || !response.data) {
        throw new Error(response.error?.message || 'Failed to get email campaigns.');
      }
      const schedules = (response.data as any).schedules || (response.data as any).campaigns || [];
      const total = (response.data as any).total ?? schedules.length;
      return {
        success: true,
        campaigns: schedules,
        total,
        message: `Successfully retrieved ${schedules.length} email campaigns (${total} total).`
      };
    } catch (error) {
      throw new Error(`Failed to get email campaigns: ${error}`);
    }
  }

  private async createEmailTemplate(params: MCPCreateEmailTemplateParams): Promise<{ success: boolean; template: any; message: string }> {
    try {
      const response = await this.ghlClient.createEmailTemplate(params);
      if (!response.success || !response.data) {
        throw new Error(response.error?.message || 'Failed to create email template.');
      }
      return {
        success: true,
        template: response.data,
        message: `Successfully created email template.`
      };
    } catch (error) {
      throw new Error(`Failed to create email template: ${error}`);
    }
  }

  private async getEmailTemplates(params: MCPGetEmailTemplatesParams): Promise<{ success: boolean; templates: GHLEmailTemplate[]; message: string }> {
    try {
      const response = await this.ghlClient.getEmailTemplates(params);
      if (!response.success || !response.data) {
        throw new Error(response.error?.message || 'Failed to get email templates.');
      }
      // GHL response shape: { builders: [...], total: [{total: N}] } or sometimes flat array
      const data: any = response.data;
      const templatesArr: any[] = Array.isArray(data) ? data : (data.builders || data.templates || []);
      const totalCount = data.total?.[0]?.total ?? templatesArr.length;
      return {
        success: true,
        templates: templatesArr,
        message: `Successfully retrieved ${templatesArr.length} email templates (${totalCount} total).`
      };
    } catch (error) {
      throw new Error(`Failed to get email templates: ${error}`);
    }
  }

  private async updateEmailTemplate(params: MCPUpdateEmailTemplateParams): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.ghlClient.updateEmailTemplate(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to update email template.');
      }
      return {
        success: true,
        message: 'Successfully updated email template.'
      };
    } catch (error) {
      throw new Error(`Failed to update email template: ${error}`);
    }
  }

  private async deleteEmailTemplate(params: MCPDeleteEmailTemplateParams): Promise<{ success: boolean; message: string }> {
    try {
      const response = await this.ghlClient.deleteEmailTemplate(params);
      if (!response.success) {
        throw new Error(response.error?.message || 'Failed to delete email template.');
      }
      return {
        success: true,
        message: 'Successfully deleted email template.'
      };
    } catch (error) {
      throw new Error(`Failed to delete email template: ${error}`);
    }
  }
} 