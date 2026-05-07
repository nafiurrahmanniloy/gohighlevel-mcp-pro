/**
 * GoHighLevel Contact Tools
 * Implements all contact management functionality for the MCP server
 */

import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { GHLApiClient } from '../clients/ghl-api-client.js';
import {
  MCPCreateContactParams,
  MCPSearchContactsParams,
  MCPUpdateContactParams,
  MCPAddContactTagsParams,
  MCPRemoveContactTagsParams,
  // Task Management
  MCPGetContactTasksParams,
  MCPCreateContactTaskParams,
  MCPGetContactTaskParams,
  MCPUpdateContactTaskParams,
  MCPDeleteContactTaskParams,
  MCPUpdateTaskCompletionParams,
  // Note Management
  MCPGetContactNotesParams,
  MCPCreateContactNoteParams,
  MCPGetContactNoteParams,
  MCPUpdateContactNoteParams,
  MCPDeleteContactNoteParams,
  // Advanced Operations
  MCPUpsertContactParams,
  MCPGetDuplicateContactParams,
  MCPGetContactsByBusinessParams,
  MCPGetContactAppointmentsParams,
  // Bulk Operations
  MCPBulkUpdateContactTagsParams,
  MCPBulkUpdateContactBusinessParams,
  // Followers Management
  MCPAddContactFollowersParams,
  MCPRemoveContactFollowersParams,
  // Campaign Management
  MCPAddContactToCampaignParams,
  MCPRemoveContactFromCampaignParams,
  MCPRemoveContactFromAllCampaignsParams,
  // Workflow Management
  MCPAddContactToWorkflowParams,
  MCPRemoveContactFromWorkflowParams,
  GHLContact,
  GHLSearchContactsResponse,
  GHLContactTagsResponse,
  GHLTask,
  GHLNote,
  GHLAppointment,
  GHLUpsertContactResponse,
  GHLBulkTagsResponse,
  GHLBulkBusinessResponse,
  GHLFollowersResponse
} from '../types/ghl-types.js';

/**
 * Contact Tools class
 * Provides comprehensive contact management capabilities
 */
export class ContactTools {
  constructor(private ghlClient: GHLApiClient) {}

  /**
   * Get tool definitions for all contact operations
   */
  getToolDefinitions(): Tool[] {
    return [
      // Basic Contact Management
      {
        name: 'create_contact',
        description: 'Create a new contact in GoHighLevel',
        inputSchema: {
          type: 'object',
          properties: {
            firstName: { type: 'string', description: 'Contact first name' },
            lastName: { type: 'string', description: 'Contact last name' },
            email: { type: 'string', description: 'Contact email address' },
            phone: { type: 'string', description: 'Contact phone number' },
            tags: { type: 'array', items: { type: 'string' }, description: 'Tags to assign to contact' },
            source: { type: 'string', description: 'Source of the contact' }
          },
          required: ['email']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'search_contacts',
        description: 'Search for contacts. Supports filtering by tag(s), email, phone, and free-text query. Returns paginated results with cursor (startAfter/startAfterId) for next page.',
        inputSchema: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Free-text search across name/email/phone' },
            email: { type: 'string', description: 'Filter by exact email address' },
            phone: { type: 'string', description: 'Filter by exact phone number' },
            tags: { type: 'array', items: { type: 'string' }, description: 'Filter contacts that have ALL of these tags' },
            limit: { type: 'number', description: 'Maximum number of results (default: 25, max: 100)' },
            startAfter: { type: 'number', description: 'Pagination cursor (timestamp from previous page meta)' },
            startAfterId: { type: 'string', description: 'Pagination cursor (contactId from previous page meta)' }
          }
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'get_contact',
        description: 'Get detailed information about a specific contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' }
          },
          required: ['contactId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'update_contact',
        description: 'Update contact information',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            firstName: { type: 'string', description: 'Contact first name' },
            lastName: { type: 'string', description: 'Contact last name' },
            email: { type: 'string', description: 'Contact email address' },
            phone: { type: 'string', description: 'Contact phone number' },
            tags: { type: 'array', items: { type: 'string' }, description: 'Tags to assign to contact' }
          },
          required: ['contactId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'delete_contact',
        description: 'Delete a contact from GoHighLevel',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' }
          },
          required: ['contactId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "delete",
            complexity: "simple"
          }
        }
      },
      {
        name: 'add_contact_tags',
        description: 'Add tags to a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            tags: { type: 'array', items: { type: 'string' }, description: 'Tags to add' }
          },
          required: ['contactId', 'tags']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'get_contacts_by_tag',
        description: 'Find all contacts that have a specific tag (or ALL of multiple tags). Composite tool that wraps search_contacts with the most common filter case. Returns up to 100 contacts per call; use pagination for more.',
        inputSchema: {
          type: 'object',
          properties: {
            tag: { type: 'string', description: 'Tag name to filter by (e.g. "booked-discovery-call"). For multiple tags use the `tags` field instead.' },
            tags: { type: 'array', items: { type: 'string' }, description: 'Filter contacts that have ALL of these tags (intersection). Either `tag` or `tags` is required.' },
            limit: { type: 'number', description: 'Max results per page (default: 100, max: 100)' },
            startAfter: { type: 'number', description: 'Pagination cursor from previous response meta' },
            startAfterId: { type: 'string', description: 'Pagination cursor (contactId) from previous response meta' }
          }
        },
        _meta: {
          labels: { category: "contacts", access: "read", complexity: "simple" }
        }
      },
      {
        name: 'consolidate_tags',
        description: 'Migrate contacts from an old tag to a new canonical tag. Adds the new tag to every contact that has the old tag. Optionally removes the old tag after migration. Useful for cleaning up tag fragmentation (e.g., consolidating `source:ig_dm` → `source-ig-dm`). Returns counts.',
        inputSchema: {
          type: 'object',
          properties: {
            oldTag: { type: 'string', description: 'The legacy/fragmented tag to migrate FROM' },
            newTag: { type: 'string', description: 'The canonical tag to migrate TO' },
            removeOldTag: { type: 'boolean', description: 'If true, remove the old tag after adding the new one. Default: false (keep both for history).' },
            dryRun: { type: 'boolean', description: 'If true, return the list of contacts that would be migrated WITHOUT actually applying changes. Default: false.' }
          },
          required: ['oldTag', 'newTag']
        },
        _meta: {
          labels: { category: "contacts", access: "write", complexity: "batch" }
        }
      },
      {
        name: 'remove_contact_tags',
        description: 'Remove tags from a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            tags: { type: 'array', items: { type: 'string' }, description: 'Tags to remove' }
          },
          required: ['contactId', 'tags']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      },

      // Task Management
      {
        name: 'get_contact_tasks',
        description: 'Get all tasks for a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' }
          },
          required: ['contactId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'create_contact_task',
        description: 'Create a new task for a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            title: { type: 'string', description: 'Task title' },
            body: { type: 'string', description: 'Task description' },
            dueDate: { type: 'string', description: 'Due date (ISO format)' },
            completed: { type: 'boolean', description: 'Task completion status' },
            assignedTo: { type: 'string', description: 'User ID to assign task to' }
          },
          required: ['contactId', 'title', 'dueDate']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'get_contact_task',
        description: 'Get a specific task for a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            taskId: { type: 'string', description: 'Task ID' }
          },
          required: ['contactId', 'taskId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'update_contact_task',
        description: 'Update a task for a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            taskId: { type: 'string', description: 'Task ID' },
            title: { type: 'string', description: 'Task title' },
            body: { type: 'string', description: 'Task description' },
            dueDate: { type: 'string', description: 'Due date (ISO format)' },
            completed: { type: 'boolean', description: 'Task completion status' },
            assignedTo: { type: 'string', description: 'User ID to assign task to' }
          },
          required: ['contactId', 'taskId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'delete_contact_task',
        description: 'Delete a task for a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            taskId: { type: 'string', description: 'Task ID' }
          },
          required: ['contactId', 'taskId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "delete",
            complexity: "simple"
          }
        }
      },
      {
        name: 'update_task_completion',
        description: 'Update task completion status',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            taskId: { type: 'string', description: 'Task ID' },
            completed: { type: 'boolean', description: 'Completion status' }
          },
          required: ['contactId', 'taskId', 'completed']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      },

      // Note Management
      {
        name: 'get_contact_notes',
        description: 'Get all notes for a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' }
          },
          required: ['contactId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'create_contact_note',
        description: 'Create a new note for a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            body: { type: 'string', description: 'Note content' },
            userId: { type: 'string', description: 'User ID creating the note' }
          },
          required: ['contactId', 'body']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'get_contact_note',
        description: 'Get a specific note for a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            noteId: { type: 'string', description: 'Note ID' }
          },
          required: ['contactId', 'noteId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'update_contact_note',
        description: 'Update a note for a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            noteId: { type: 'string', description: 'Note ID' },
            body: { type: 'string', description: 'Note content' },
            userId: { type: 'string', description: 'User ID updating the note' }
          },
          required: ['contactId', 'noteId', 'body']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'delete_contact_note',
        description: 'Delete a note for a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            noteId: { type: 'string', description: 'Note ID' }
          },
          required: ['contactId', 'noteId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "delete",
            complexity: "simple"
          }
        }
      },

      // Advanced Contact Operations
      {
        name: 'upsert_contact',
        description: 'Create or update contact based on email/phone (smart merge)',
        inputSchema: {
          type: 'object',
          properties: {
            firstName: { type: 'string', description: 'Contact first name' },
            lastName: { type: 'string', description: 'Contact last name' },
            email: { type: 'string', description: 'Contact email address' },
            phone: { type: 'string', description: 'Contact phone number' },
            tags: { type: 'array', items: { type: 'string' }, description: 'Tags to assign to contact' },
            source: { type: 'string', description: 'Source of the contact' },
            assignedTo: { type: 'string', description: 'User ID to assign contact to' }
          }
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "complex"
          }
        }
      },
      {
        name: 'get_duplicate_contact',
        description: 'Check for duplicate contacts by email or phone',
        inputSchema: {
          type: 'object',
          properties: {
            email: { type: 'string', description: 'Email to check for duplicates' },
            phone: { type: 'string', description: 'Phone to check for duplicates' }
          }
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'get_contacts_by_business',
        description: 'Get contacts associated with a specific business',
        inputSchema: {
          type: 'object',
          properties: {
            businessId: { type: 'string', description: 'Business ID' },
            limit: { type: 'number', description: 'Maximum number of results' },
            skip: { type: 'number', description: 'Number of results to skip' },
            query: { type: 'string', description: 'Search query' }
          },
          required: ['businessId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'get_contact_appointments',
        description: 'Get all appointments for a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' }
          },
          required: ['contactId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "read",
            complexity: "simple"
          }
        }
      },

      // Bulk Operations
      {
        name: 'bulk_update_contact_tags',
        description: 'Bulk add or remove tags from multiple contacts',
        inputSchema: {
          type: 'object',
          properties: {
            contactIds: { type: 'array', items: { type: 'string' }, description: 'Array of contact IDs' },
            tags: { type: 'array', items: { type: 'string' }, description: 'Tags to add or remove' },
            operation: { type: 'string', enum: ['add', 'remove'], description: 'Operation to perform' },
            removeAllTags: { type: 'boolean', description: 'Remove all existing tags before adding new ones' }
          },
          required: ['contactIds', 'tags', 'operation']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "batch"
          }
        }
      },
      {
        name: 'bulk_update_contact_business',
        description: 'Bulk update business association for multiple contacts',
        inputSchema: {
          type: 'object',
          properties: {
            contactIds: { type: 'array', items: { type: 'string' }, description: 'Array of contact IDs' },
            businessId: { type: 'string', description: 'Business ID (null to remove from business)' }
          },
          required: ['contactIds']
        },
        _meta: { labels: { category: "contacts", access: "write", complexity: "batch" } }
      },
      {
        name: 'bulk_assign_contacts',
        description: 'Assign many contacts to a user (sales rep / VA) at once. Sequentially calls update_contact for each contactId. Returns success/failure counts. Use this when distributing leads to team members.',
        inputSchema: {
          type: 'object',
          properties: {
            contactIds: { type: 'array', items: { type: 'string' }, description: 'Contact IDs to assign' },
            userId: { type: 'string', description: 'GHL user ID to assign them to' },
            unassign: { type: 'boolean', description: 'If true, set assignedTo to null instead' }
          },
          required: ['contactIds', 'userId']
        },
        _meta: { labels: { category: "contacts", access: "write", complexity: "batch" } }
      },

      // Followers Management
      {
        name: 'add_contact_followers',
        description: 'Add followers to a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            followers: { type: 'array', items: { type: 'string' }, description: 'Array of user IDs to add as followers' }
          },
          required: ['contactId', 'followers']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'remove_contact_followers',
        description: 'Remove followers from a contact',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            followers: { type: 'array', items: { type: 'string' }, description: 'Array of user IDs to remove as followers' }
          },
          required: ['contactId', 'followers']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      },

      // Campaign Management
      {
        name: 'add_contact_to_campaign',
        description: 'Add contact to a marketing campaign',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            campaignId: { type: 'string', description: 'Campaign ID' }
          },
          required: ['contactId', 'campaignId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'remove_contact_from_campaign',
        description: 'Remove contact from a specific campaign',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            campaignId: { type: 'string', description: 'Campaign ID' }
          },
          required: ['contactId', 'campaignId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'remove_contact_from_all_campaigns',
        description: 'Remove contact from all campaigns',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' }
          },
          required: ['contactId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "batch"
          }
        }
      },

      // Workflow Management
      {
        name: 'add_contact_to_workflow',
        description: 'Add contact to a workflow',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            workflowId: { type: 'string', description: 'Workflow ID' },
            eventStartTime: { type: 'string', description: 'Event start time (ISO format)' }
          },
          required: ['contactId', 'workflowId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'bulk_add_contacts_to_workflow',
        description: 'Add MANY contacts to a workflow in one call. Sequentially calls add_contact_to_workflow for each contactId. Optionally filter by tag first (provide a `tag` instead of `contactIds` to enroll all contacts with that tag). Returns counts + failures. Useful for retroactive workflow enrollment after fixing missing triggers.',
        inputSchema: {
          type: 'object',
          properties: {
            contactIds: { type: 'array', items: { type: 'string' }, description: 'Contact IDs to enroll. Either contactIds OR tag is required.' },
            tag: { type: 'string', description: 'Tag to filter contacts by (alternative to contactIds — looks up all contacts with this tag and enrolls them).' },
            workflowId: { type: 'string', description: 'Workflow ID' },
            eventStartTime: { type: 'string', description: 'Event start time (ISO format), optional' }
          },
          required: ['workflowId']
        },
        _meta: { labels: { category: "contacts", access: "write", complexity: "batch" } }
      },
      {
        name: 'find_all_duplicates',
        description: 'Scan ALL contacts in the location and return groups of duplicates (contacts sharing the same normalized email or phone). Returns each group with a recommended primary (oldest createdAt = most history) and the duplicates list. GHL has no merge API (UI-only), so this is the discovery half — feed the output to a human to merge in the UI, or use the returned IDs to manually transfer notes/tags before deletion. Common use case: agency onboards a new sub-account, finds 200 dupes from imports, fixes them in one pass. Paginates up to ~10k contacts. Note: scans all contacts by default; pass `tag` to limit scope.',
        inputSchema: {
          type: 'object',
          properties: {
            tag: { type: 'string', description: 'Optional: only scan contacts with this tag (faster for targeted cleanup).' },
            matchOn: { type: 'string', enum: ['email', 'phone', 'either'], description: 'Match by email, phone, or either (default: either).' },
            minGroupSize: { type: 'number', description: 'Only return groups with this many contacts or more (default: 2).' },
            maxScan: { type: 'number', description: 'Cap total contacts scanned (default: 10000). Lower for faster runs.' }
          }
        },
        _meta: { labels: { category: "contacts", access: "read", complexity: "batch" } }
      },
      {
        name: 'remove_contact_from_workflow',
        description: 'Remove contact from a workflow',
        inputSchema: {
          type: 'object',
          properties: {
            contactId: { type: 'string', description: 'Contact ID' },
            workflowId: { type: 'string', description: 'Workflow ID' },
            eventStartTime: { type: 'string', description: 'Event start time (ISO format)' }
          },
          required: ['contactId', 'workflowId']
        },
        _meta: {
          labels: {
            category: "contacts",
            access: "write",
            complexity: "simple"
          }
        }
      }
    ];
  }

  /**
   * Execute a contact tool with the given parameters
   */
  async executeTool(toolName: string, params: any): Promise<any> {
    try {
      switch (toolName) {
        // Basic Contact Management
      case 'create_contact':
          return await this.createContact(params as MCPCreateContactParams);
        case 'search_contacts':
          return await this.searchContacts(params as MCPSearchContactsParams);
        case 'get_contact':
          return await this.getContact(params.contactId);
        case 'update_contact':
          return await this.updateContact(params as MCPUpdateContactParams);
        case 'delete_contact':
          return await this.deleteContact(params.contactId);
        case 'add_contact_tags':
          return await this.addContactTags(params as MCPAddContactTagsParams);
        case 'remove_contact_tags':
          return await this.removeContactTags(params as MCPRemoveContactTagsParams);
        case 'get_contacts_by_tag':
          return await this.getContactsByTag(params as any);
        case 'consolidate_tags':
          return await this.consolidateTags(params as any);

        // Task Management
        case 'get_contact_tasks':
          return await this.getContactTasks(params as MCPGetContactTasksParams);
        case 'create_contact_task':
          return await this.createContactTask(params as MCPCreateContactTaskParams);
        case 'get_contact_task':
          return await this.getContactTask(params as MCPGetContactTaskParams);
        case 'update_contact_task':
          return await this.updateContactTask(params as MCPUpdateContactTaskParams);
        case 'delete_contact_task':
          return await this.deleteContactTask(params as MCPDeleteContactTaskParams);
        case 'update_task_completion':
          return await this.updateTaskCompletion(params as MCPUpdateTaskCompletionParams);

        // Note Management
        case 'get_contact_notes':
          return await this.getContactNotes(params as MCPGetContactNotesParams);
        case 'create_contact_note':
          return await this.createContactNote(params as MCPCreateContactNoteParams);
        case 'get_contact_note':
          return await this.getContactNote(params as MCPGetContactNoteParams);
        case 'update_contact_note':
          return await this.updateContactNote(params as MCPUpdateContactNoteParams);
        case 'delete_contact_note':
          return await this.deleteContactNote(params as MCPDeleteContactNoteParams);

        // Advanced Operations
        case 'upsert_contact':
          return await this.upsertContact(params as MCPUpsertContactParams);
        case 'get_duplicate_contact':
          return await this.getDuplicateContact(params as MCPGetDuplicateContactParams);
        case 'get_contacts_by_business':
          return await this.getContactsByBusiness(params as MCPGetContactsByBusinessParams);
        case 'get_contact_appointments':
          return await this.getContactAppointments(params as MCPGetContactAppointmentsParams);

        // Bulk Operations
        case 'bulk_update_contact_tags':
          return await this.bulkUpdateContactTags(params as MCPBulkUpdateContactTagsParams);
        case 'bulk_update_contact_business':
          return await this.bulkUpdateContactBusiness(params as MCPBulkUpdateContactBusinessParams);
        case 'bulk_assign_contacts':
          return await this.bulkAssignContacts(params as any);

        // Followers Management
        case 'add_contact_followers':
          return await this.addContactFollowers(params as MCPAddContactFollowersParams);
        case 'remove_contact_followers':
          return await this.removeContactFollowers(params as MCPRemoveContactFollowersParams);

        // Campaign Management
        case 'add_contact_to_campaign':
          return await this.addContactToCampaign(params as MCPAddContactToCampaignParams);
        case 'remove_contact_from_campaign':
          return await this.removeContactFromCampaign(params as MCPRemoveContactFromCampaignParams);
        case 'remove_contact_from_all_campaigns':
          return await this.removeContactFromAllCampaigns(params as MCPRemoveContactFromAllCampaignsParams);

        // Workflow Management
        case 'add_contact_to_workflow':
          return await this.addContactToWorkflow(params as MCPAddContactToWorkflowParams);
        case 'bulk_add_contacts_to_workflow':
          return await this.bulkAddContactsToWorkflow(params as any);
        case 'find_all_duplicates':
          return await this.findAllDuplicates(params as any);
        case 'remove_contact_from_workflow':
          return await this.removeContactFromWorkflow(params as MCPRemoveContactFromWorkflowParams);
      
      default:
          throw new Error(`Unknown tool: ${toolName}`);
      }
    } catch (error) {
      console.error(`Error executing contact tool ${toolName}:`, error);
      throw error;
    }
  }

  // Implementation methods...

  // Basic Contact Management
  private async createContact(params: MCPCreateContactParams): Promise<GHLContact> {
    const response = await this.ghlClient.createContact({
        locationId: this.ghlClient.getConfig().locationId,
        firstName: params.firstName,
        lastName: params.lastName,
        email: params.email,
        phone: params.phone,
        tags: params.tags,
      source: params.source
    });

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to create contact');
    }

    return response.data!;
  }

  private async searchContacts(params: MCPSearchContactsParams & { tags?: string[] | string; startAfter?: number; startAfterId?: string }): Promise<GHLSearchContactsResponse> {
    // Defensive deserialization for tags array (handles JSON-string-encoded arrays)
    let tags: string[] | undefined;
    const rawTags = (params as any).tags;
    if (Array.isArray(rawTags)) tags = rawTags;
    else if (typeof rawTags === 'string') {
      try { tags = JSON.parse(rawTags); } catch { tags = [rawTags]; }
    }
    if (!Array.isArray(tags) || tags.length === 0) tags = undefined;

    const response = await this.ghlClient.searchContacts({
      locationId: this.ghlClient.getConfig().locationId,
      query: params.query,
      limit: params.limit,
      startAfter: (params as any).startAfter,
      startAfterId: (params as any).startAfterId,
      filters: {
        ...(params.email && { email: params.email }),
        ...(params.phone && { phone: params.phone }),
        ...(tags && { tags })
      }
    } as any);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to search contacts');
    }

    return response.data!;
  }

  private async getContact(contactId: string): Promise<GHLContact> {
    const response = await this.ghlClient.getContact(contactId);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to get contact');
    }

    return response.data!;
  }

  private async updateContact(params: MCPUpdateContactParams): Promise<GHLContact> {
    const response = await this.ghlClient.updateContact(params.contactId, {
      firstName: params.firstName,
      lastName: params.lastName,
      email: params.email,
      phone: params.phone,
      tags: params.tags
    });

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to update contact');
    }

    return response.data!;
  }

  private async deleteContact(contactId: string): Promise<{ succeded: boolean }> {
    const response = await this.ghlClient.deleteContact(contactId);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to delete contact');
    }

    return response.data!;
  }

  private async addContactTags(params: MCPAddContactTagsParams): Promise<GHLContactTagsResponse> {
    const tags = this.parseTagsArray((params as any).tags);
    if (tags.length === 0) {
      throw new Error('addContactTags requires a non-empty tags array');
    }
    const response = await this.ghlClient.addContactTags(params.contactId, tags);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to add contact tags');
    }

    return response.data!;
  }

  private async removeContactTags(params: MCPRemoveContactTagsParams): Promise<GHLContactTagsResponse> {
    const tags = this.parseTagsArray((params as any).tags);
    const response = await this.ghlClient.removeContactTags(params.contactId, tags);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to remove contact tags');
    }

    return response.data!;
  }

  /**
   * Defensive parser for tag arrays.
   * Handles: array, JSON-string-encoded array, single string, null/undefined.
   */
  private parseTagsArray(input: unknown): string[] {
    if (Array.isArray(input)) return input.map(String);
    if (typeof input === 'string') {
      try { const parsed = JSON.parse(input); return Array.isArray(parsed) ? parsed.map(String) : [input]; }
      catch { return [input]; }
    }
    return input ? [String(input)] : [];
  }

  /**
   * Find all contacts with a specific tag (or all of multiple tags).
   * Composite tool wrapping search_contacts for the most common case.
   */
  private async getContactsByTag(params: { tag?: string; tags?: string[] | string; limit?: number; startAfter?: number; startAfterId?: string }): Promise<any> {
    const tagsList = params.tags
      ? this.parseTagsArray(params.tags)
      : (params.tag ? [params.tag] : []);
    if (tagsList.length === 0) {
      throw new Error('get_contacts_by_tag requires either `tag` (string) or `tags` (array)');
    }
    const response = await this.ghlClient.searchContacts({
      locationId: this.ghlClient.getConfig().locationId,
      limit: params.limit || 100,
      startAfter: params.startAfter,
      startAfterId: params.startAfterId,
      filters: { tags: tagsList }
    } as any);
    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to get contacts by tag');
    }
    return response.data!;
  }

  /**
   * Migrate contacts from old tag → new canonical tag.
   * Optionally removes the old tag after migration.
   * Optionally dry-run to preview which contacts would be affected.
   */
  private async consolidateTags(params: { oldTag: string; newTag: string; removeOldTag?: boolean; dryRun?: boolean }): Promise<{ success: boolean; migrated: number; failed: number; affectedContactIds: string[]; dryRun: boolean; message: string }> {
    if (!params.oldTag || !params.newTag) {
      throw new Error('consolidate_tags requires oldTag and newTag');
    }
    if (params.oldTag === params.newTag) {
      throw new Error('oldTag and newTag must differ');
    }

    // Find contacts with the old tag (paginate up to 1000)
    const affected: string[] = [];
    let startAfter: number | undefined;
    let startAfterId: string | undefined;
    let safety = 0;
    while (safety < 10) {
      safety++;
      const resp = await this.ghlClient.searchContacts({
        locationId: this.ghlClient.getConfig().locationId,
        limit: 100,
        startAfter,
        startAfterId,
        filters: { tags: [params.oldTag] }
      } as any);
      if (!resp.success) break;
      const data: any = resp.data;
      const batch: any[] = data?.contacts || [];
      for (const c of batch) {
        if (c.id) affected.push(c.id);
      }
      const meta = data?.meta;
      if (!meta || !meta.nextPageUrl || batch.length < 100) break;
      startAfter = meta.startAfter;
      startAfterId = meta.startAfterId;
    }

    if (params.dryRun) {
      return {
        success: true,
        migrated: 0,
        failed: 0,
        affectedContactIds: affected,
        dryRun: true,
        message: `[DRY RUN] Would migrate ${affected.length} contacts from "${params.oldTag}" → "${params.newTag}"${params.removeOldTag ? ' (and remove old tag)' : ''}.`
      };
    }

    // Apply via bulk update
    let migrated = 0;
    let failed = 0;
    if (affected.length > 0) {
      try {
        const addResp = await this.ghlClient.bulkUpdateContactTags(affected, [params.newTag], 'add', false);
        if (addResp.success) migrated = affected.length;
        else failed = affected.length;
      } catch {
        failed = affected.length;
      }
      if (params.removeOldTag && migrated > 0) {
        try {
          await this.ghlClient.bulkUpdateContactTags(affected, [params.oldTag], 'remove', false);
        } catch {
          // Non-fatal — new tag is added even if remove fails
        }
      }
    }

    return {
      success: failed === 0,
      migrated,
      failed,
      affectedContactIds: affected,
      dryRun: false,
      message: `Migrated ${migrated} contacts from "${params.oldTag}" → "${params.newTag}"${params.removeOldTag ? ' (old tag removed)' : ''}. Failed: ${failed}.`
    };
  }

  // Task Management
  private async getContactTasks(params: MCPGetContactTasksParams): Promise<GHLTask[]> {
    const response = await this.ghlClient.getContactTasks(params.contactId);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to get contact tasks');
    }

    return response.data!;
  }

  private async createContactTask(params: MCPCreateContactTaskParams): Promise<GHLTask> {
    const response = await this.ghlClient.createContactTask(params.contactId, {
      title: params.title,
      body: params.body,
      dueDate: params.dueDate,
      completed: params.completed || false,
      assignedTo: params.assignedTo
    });

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to create contact task');
    }

    return response.data!;
  }

  private async getContactTask(params: MCPGetContactTaskParams): Promise<GHLTask> {
    const response = await this.ghlClient.getContactTask(params.contactId, params.taskId);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to get contact task');
    }

    return response.data!;
  }

  private async updateContactTask(params: MCPUpdateContactTaskParams): Promise<GHLTask> {
    const response = await this.ghlClient.updateContactTask(params.contactId, params.taskId, {
      title: params.title,
      body: params.body,
      dueDate: params.dueDate,
      completed: params.completed,
      assignedTo: params.assignedTo
    });

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to update contact task');
    }

    return response.data!;
  }

  private async deleteContactTask(params: MCPDeleteContactTaskParams): Promise<{ succeded: boolean }> {
    const response = await this.ghlClient.deleteContactTask(params.contactId, params.taskId);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to delete contact task');
    }

    return response.data!;
  }

  private async updateTaskCompletion(params: MCPUpdateTaskCompletionParams): Promise<GHLTask> {
    const response = await this.ghlClient.updateTaskCompletion(params.contactId, params.taskId, params.completed);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to update task completion');
    }

    return response.data!;
  }

  // Note Management
  private async getContactNotes(params: MCPGetContactNotesParams): Promise<GHLNote[]> {
    const response = await this.ghlClient.getContactNotes(params.contactId);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to get contact notes');
    }

    return response.data!;
  }

  private async createContactNote(params: MCPCreateContactNoteParams): Promise<GHLNote> {
    const response = await this.ghlClient.createContactNote(params.contactId, {
      body: params.body,
      userId: params.userId
    });

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to create contact note');
    }

    return response.data!;
  }

  private async getContactNote(params: MCPGetContactNoteParams): Promise<GHLNote> {
    const response = await this.ghlClient.getContactNote(params.contactId, params.noteId);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to get contact note');
    }

    return response.data!;
  }

  private async updateContactNote(params: MCPUpdateContactNoteParams): Promise<GHLNote> {
    const response = await this.ghlClient.updateContactNote(params.contactId, params.noteId, {
      body: params.body,
      userId: params.userId
    });

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to update contact note');
    }

    return response.data!;
  }

  private async deleteContactNote(params: MCPDeleteContactNoteParams): Promise<{ succeded: boolean }> {
    const response = await this.ghlClient.deleteContactNote(params.contactId, params.noteId);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to delete contact note');
    }

    return response.data!;
  }

  // Advanced Operations
  private async upsertContact(params: MCPUpsertContactParams): Promise<GHLUpsertContactResponse> {
    const response = await this.ghlClient.upsertContact({
      locationId: this.ghlClient.getConfig().locationId,
      firstName: params.firstName,
      lastName: params.lastName,
      name: params.name,
      email: params.email,
      phone: params.phone,
      address1: params.address,
      city: params.city,
      state: params.state,
      country: params.country,
      postalCode: params.postalCode,
      website: params.website,
      timezone: params.timezone,
      companyName: params.companyName,
      tags: params.tags,
      customFields: params.customFields,
      source: params.source,
      assignedTo: params.assignedTo
    });

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to upsert contact');
    }

    return response.data!;
  }

  private async getDuplicateContact(params: MCPGetDuplicateContactParams): Promise<GHLContact | null> {
    const response = await this.ghlClient.getDuplicateContact(params.email, params.phone);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to check for duplicate contact');
    }

    return response.data!;
  }

  private async getContactsByBusiness(params: MCPGetContactsByBusinessParams): Promise<GHLSearchContactsResponse> {
    const response = await this.ghlClient.getContactsByBusiness(params.businessId, {
      limit: params.limit,
      skip: params.skip,
      query: params.query
    });

      if (!response.success) {
      throw new Error(response.error?.message || 'Failed to get contacts by business');
    }

    return response.data!;
  }

  private async getContactAppointments(params: MCPGetContactAppointmentsParams): Promise<GHLAppointment[]> {
    const response = await this.ghlClient.getContactAppointments(params.contactId);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to get contact appointments');
    }

    return response.data!;
  }

  // Bulk Operations
  private async bulkUpdateContactTags(params: MCPBulkUpdateContactTagsParams): Promise<GHLBulkTagsResponse> {
    const contactIds = this.parseTagsArray((params as any).contactIds);
    const tags = this.parseTagsArray((params as any).tags);
    if (contactIds.length === 0) throw new Error('bulkUpdateContactTags requires non-empty contactIds');
    if (tags.length === 0) throw new Error('bulkUpdateContactTags requires non-empty tags');
    const response = await this.ghlClient.bulkUpdateContactTags(
      contactIds,
      tags,
      params.operation,
      params.removeAllTags
    );

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to bulk update contact tags');
    }

    return response.data!;
  }

  private async bulkUpdateContactBusiness(params: MCPBulkUpdateContactBusinessParams): Promise<GHLBulkBusinessResponse> {
    const response = await this.ghlClient.bulkUpdateContactBusiness(params.contactIds, params.businessId);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to bulk update contact business');
    }

    return response.data!;
  }

  /**
   * Bulk-assign many contacts to a user. Calls updateContact per contact.
   */
  private async bulkAssignContacts(params: { contactIds: string[] | string; userId?: string; unassign?: boolean }): Promise<{ success: boolean; assigned: number; failed: number; failures?: any[]; message: string }> {
    const contactIds = Array.isArray(params.contactIds)
      ? params.contactIds
      : (typeof params.contactIds === 'string' ? JSON.parse(params.contactIds) : []);
    if (!Array.isArray(contactIds) || contactIds.length === 0) {
      throw new Error('bulk_assign_contacts requires non-empty contactIds');
    }
    if (!params.userId && !params.unassign) {
      throw new Error('bulk_assign_contacts requires userId (or unassign:true)');
    }

    const assignedTo = params.unassign ? null : params.userId;
    let ok = 0, fail = 0;
    const failures: any[] = [];
    for (const cid of contactIds) {
      try {
        const resp = await this.ghlClient.updateContact(cid, { assignedTo } as any);
        if (resp.success) ok++;
        else { fail++; failures.push({ contactId: cid, error: resp.error?.message || 'unknown' }); }
      } catch (e: any) {
        fail++;
        failures.push({ contactId: cid, error: e?.message || String(e) });
      }
    }
    return {
      success: fail === 0,
      assigned: ok,
      failed: fail,
      failures: failures.length > 0 ? failures : undefined,
      message: params.unassign
        ? `Unassigned ${ok}/${contactIds.length} contacts. ${fail} failed.`
        : `Assigned ${ok}/${contactIds.length} contacts to user ${params.userId}. ${fail} failed.`
    };
  }

  // Followers Management
  private async addContactFollowers(params: MCPAddContactFollowersParams): Promise<GHLFollowersResponse> {
    const response = await this.ghlClient.addContactFollowers(params.contactId, params.followers);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to add contact followers');
    }

    return response.data!;
  }

  private async removeContactFollowers(params: MCPRemoveContactFollowersParams): Promise<GHLFollowersResponse> {
    const response = await this.ghlClient.removeContactFollowers(params.contactId, params.followers);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to remove contact followers');
    }

    return response.data!;
  }

  // Campaign Management
  private async addContactToCampaign(params: MCPAddContactToCampaignParams): Promise<{ succeded: boolean }> {
    const response = await this.ghlClient.addContactToCampaign(params.contactId, params.campaignId);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to add contact to campaign');
    }

    return response.data!;
  }

  private async removeContactFromCampaign(params: MCPRemoveContactFromCampaignParams): Promise<{ succeded: boolean }> {
    const response = await this.ghlClient.removeContactFromCampaign(params.contactId, params.campaignId);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to remove contact from campaign');
    }

    return response.data!;
  }

  private async removeContactFromAllCampaigns(params: MCPRemoveContactFromAllCampaignsParams): Promise<{ succeded: boolean }> {
    const response = await this.ghlClient.removeContactFromAllCampaigns(params.contactId);

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to remove contact from all campaigns');
    }

    return response.data!;
  }

  // Workflow Management
  private async addContactToWorkflow(params: MCPAddContactToWorkflowParams): Promise<{ succeded: boolean }> {
    const response = await this.ghlClient.addContactToWorkflow(
      params.contactId,
      params.workflowId,
      params.eventStartTime
    );

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to add contact to workflow');
    }

    return response.data!;
  }

  /**
   * Bulk-enroll contacts in a workflow. Either pass contactIds directly,
   * or pass a tag to look up + enroll all contacts with that tag.
   */
  private async bulkAddContactsToWorkflow(params: { contactIds?: string[]; tag?: string; workflowId: string; eventStartTime?: string }): Promise<{ success: boolean; enrolled: number; failed: number; failures?: any[]; message: string }> {
    if (!params.workflowId) throw new Error('bulk_add_contacts_to_workflow requires workflowId');
    let contactIds: string[];
    if (Array.isArray(params.contactIds)) {
      contactIds = params.contactIds;
    } else if (params.tag) {
      // Look up by tag — paginate to gather ALL matching contacts
      contactIds = [];
      let startAfter: any;
      let startAfterId: any;
      let safety = 0;
      while (safety < 50) {
        safety++;
        const resp = await this.ghlClient.searchContacts({
          locationId: this.ghlClient.getConfig().locationId,
          limit: 100,
          startAfter,
          startAfterId,
          filters: { tags: [params.tag] }
        } as any);
        if (!resp.success) throw new Error('Failed to fetch contacts by tag');
        const data: any = resp.data;
        const batch = (data?.contacts || []).map((c: any) => c.id).filter((id: any) => !!id);
        contactIds.push(...batch);
        const meta: any = data?.meta;
        if (!meta || batch.length < 100) break;
        if (!meta.startAfter && !meta.startAfterId) break;
        startAfter = meta.startAfter;
        startAfterId = meta.startAfterId;
      }
    } else {
      throw new Error('bulk_add_contacts_to_workflow requires either contactIds or tag');
    }
    if (contactIds.length === 0) {
      return { success: true, enrolled: 0, failed: 0, message: 'No contacts to enroll.' };
    }
    let ok = 0, fail = 0;
    const failures: any[] = [];
    for (const cid of contactIds) {
      try {
        const r = await this.ghlClient.addContactToWorkflow(cid, params.workflowId, params.eventStartTime);
        if (r.success) ok++;
        else { fail++; failures.push({ contactId: cid, error: r.error?.message || 'unknown' }); }
      } catch (e: any) {
        fail++;
        failures.push({ contactId: cid, error: e?.message || String(e) });
      }
    }
    return {
      success: fail === 0,
      enrolled: ok,
      failed: fail,
      failures: failures.length > 0 ? failures : undefined,
      message: `Enrolled ${ok}/${contactIds.length} contacts in workflow ${params.workflowId}. ${fail} failed.`
    };
  }

  /**
   * Scan all contacts (or contacts with a tag) and return groups of duplicates.
   * GHL has no merge API — this is the discovery half. Returns groups + recommended primary.
   */
  private async findAllDuplicates(params: { tag?: string; matchOn?: 'email' | 'phone' | 'either'; minGroupSize?: number; maxScan?: number } = {}): Promise<any> {
    const matchOn = params.matchOn || 'either';
    const minGroupSize = params.minGroupSize || 2;
    const maxScan = Math.min(params.maxScan || 10000, 50000);
    const filters: any = params.tag ? { tags: [params.tag] } : undefined;
    const all: Array<any> = [];
    let startAfter: any;
    let startAfterId: any;
    let safety = 0;
    while (all.length < maxScan && safety < 200) {
      safety++;
      const resp = await this.ghlClient.searchContacts({
        locationId: this.ghlClient.getConfig().locationId,
        limit: 100,
        startAfter,
        startAfterId,
        ...(filters && { filters })
      } as any);
      if (!resp.success) break;
      const data: any = resp.data || {};
      const batch = data.contacts || [];
      if (batch.length === 0) break;
      for (const c of batch) {
        all.push({
          id: c.id,
          email: (c.email || '').trim().toLowerCase() || null,
          phone: (c.phone || '').replace(/[^\d+]/g, '') || null,
          firstName: c.firstName || null,
          lastName: c.lastName || null,
          fullName: c.contactName || c.fullNameLowerCase || null,
          createdAt: c.dateAdded || c.createdAt || null,
          tags: c.tags || []
        });
      }
      const meta: any = data.meta || {};
      if (batch.length < 100) break;
      if (!meta.startAfter && !meta.startAfterId) break;
      startAfter = meta.startAfter;
      startAfterId = meta.startAfterId;
    }
    const byEmail = new Map<string, any[]>();
    const byPhone = new Map<string, any[]>();
    for (const c of all) {
      if ((matchOn === 'email' || matchOn === 'either') && c.email) {
        if (!byEmail.has(c.email)) byEmail.set(c.email, []);
        byEmail.get(c.email)!.push(c);
      }
      if ((matchOn === 'phone' || matchOn === 'either') && c.phone) {
        if (!byPhone.has(c.phone)) byPhone.set(c.phone, []);
        byPhone.get(c.phone)!.push(c);
      }
    }
    const seen = new Set<string>();
    const groups: any[] = [];
    const buildGroup = (members: any[], key: string, matchedBy: string) => {
      if (members.length < minGroupSize) return;
      const sorted = [...members].sort((a, b) => {
        const at = a.createdAt ? new Date(a.createdAt).getTime() : Infinity;
        const bt = b.createdAt ? new Date(b.createdAt).getTime() : Infinity;
        return at - bt;
      });
      const groupKey = sorted.map(m => m.id).sort().join('|');
      if (seen.has(groupKey)) return;
      seen.add(groupKey);
      groups.push({
        matchedBy,
        matchedValue: key,
        size: sorted.length,
        recommendedPrimary: { id: sorted[0].id, email: sorted[0].email, phone: sorted[0].phone, fullName: sorted[0].fullName, createdAt: sorted[0].createdAt },
        duplicates: sorted.slice(1).map(m => ({ id: m.id, email: m.email, phone: m.phone, fullName: m.fullName, createdAt: m.createdAt, tags: m.tags }))
      });
    };
    for (const [k, v] of byEmail.entries()) buildGroup(v, k, 'email');
    for (const [k, v] of byPhone.entries()) buildGroup(v, k, 'phone');
    const totalDuplicates = groups.reduce((sum, g) => sum + g.duplicates.length, 0);
    return {
      success: true,
      scanned: all.length,
      groupCount: groups.length,
      duplicateContactCount: totalDuplicates,
      wouldKeep: groups.length,
      wouldRemove: totalDuplicates,
      groups,
      note: 'GHL has no merge-contact API — these IDs are for human review. Recommended primary = oldest createdAt (most history). Use the GHL UI Manage & Merge tool, or manually transfer notes/tags before deletion.',
      message: `Scanned ${all.length} contacts. Found ${groups.length} duplicate group${groups.length === 1 ? '' : 's'} containing ${totalDuplicates} extra contact${totalDuplicates === 1 ? '' : 's'} that could be merged.`
    };
  }

  private async removeContactFromWorkflow(params: MCPRemoveContactFromWorkflowParams): Promise<{ succeded: boolean }> {
    const response = await this.ghlClient.removeContactFromWorkflow(
      params.contactId,
      params.workflowId,
      params.eventStartTime
    );

    if (!response.success) {
      throw new Error(response.error?.message || 'Failed to remove contact from workflow');
    }

    return response.data!;
  }
} 