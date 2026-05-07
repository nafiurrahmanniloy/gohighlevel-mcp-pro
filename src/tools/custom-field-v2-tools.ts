import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { GHLApiClient } from '../clients/ghl-api-client.js';
import {
  MCPV2CreateCustomFieldParams,
  MCPV2UpdateCustomFieldParams,
  MCPV2GetCustomFieldByIdParams,
  MCPV2DeleteCustomFieldParams,
  MCPV2GetCustomFieldsByObjectKeyParams,
  MCPV2CreateCustomFieldFolderParams,
  MCPV2UpdateCustomFieldFolderParams,
  MCPV2DeleteCustomFieldFolderParams
} from '../types/ghl-types.js';

export class CustomFieldV2Tools {
  constructor(private apiClient: GHLApiClient) {}

  getTools(): Tool[] {
    return [
      // Custom Field Management Tools
      {
        name: 'ghl_get_custom_field_by_id',
        description: 'Get a custom field or folder by its ID. Supports custom objects and company (business) fields.',
        inputSchema: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'The ID of the custom field or folder to retrieve'
            },
          },
          required: ['id']
        },
        _meta: {
          labels: {
            category: "custom-fields",
            access: "read",
            complexity: "simple"
          }
        }
      },
      {
        name: 'ghl_create_custom_field',
        description: 'Create a new custom field for custom objects or company (business). Supports various field types including text, number, options, date, file upload, etc.',
        inputSchema: {
          type: 'object',
          properties: {
            locationId: {
              type: 'string',
              description: 'GoHighLevel location ID (will use default if not provided)'
            },
            name: {
              type: 'string',
              description: 'Field name (optional for some field types)'
            },
            description: {
              type: 'string',
              description: 'Description of the field'
            },
            placeholder: {
              type: 'string',
              description: 'Placeholder text for the field'
            },
            showInForms: {
              type: 'boolean',
              description: 'Whether the field should be shown in forms',
              default: true
            },
            options: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  key: {
                    type: 'string',
                    description: 'Key of the option'
                  },
                  label: {
                    type: 'string',
                    description: 'Label of the option'
                  },
                  url: {
                    type: 'string',
                    description: 'URL associated with the option (only for RADIO type)'
                  },
                },
                required: ['key', 'label']
              },
              description: 'Options for the field (required for SINGLE_OPTIONS, MULTIPLE_OPTIONS, RADIO, CHECKBOX, TEXTBOX_LIST types)'
            },
            acceptedFormats: {
              type: 'string',
              enum: ['.pdf', '.docx', '.doc', '.jpg', '.jpeg', '.png', '.gif', '.csv', '.xlsx', '.xls', 'all'],
              description: 'Allowed file formats for uploads (only for FILE_UPLOAD type)'
            },
            dataType: {
              type: 'string',
              enum: ['TEXT', 'LARGE_TEXT', 'NUMERICAL', 'PHONE', 'MONETORY', 'CHECKBOX', 'SINGLE_OPTIONS', 'MULTIPLE_OPTIONS', 'DATE', 'TEXTBOX_LIST', 'FILE_UPLOAD', 'RADIO', 'EMAIL'],
              description: 'Type of field to create'
            },
            fieldKey: {
              type: 'string',
              description: 'Field key. Format: "custom_object.{objectKey}.{fieldKey}" for custom objects. Example: "custom_object.pet.name"'
            },
            objectKey: {
              type: 'string',
              description: 'The object key. Format: "custom_object.{objectKey}" for custom objects. Example: "custom_object.pet"'
            },
            maxFileLimit: {
              type: 'number',
              description: 'Maximum file limit for uploads (only for FILE_UPLOAD type)'
            },
            allowCustomOption: {
              type: 'boolean',
              description: 'Allow users to add custom option values for RADIO type fields'
            },
            parentId: {
              type: 'string',
              description: 'ID of the parent folder for organization'
            }
          },
          required: ['dataType', 'fieldKey', 'objectKey', 'parentId']
        },
        _meta: {
          labels: {
            category: "custom-fields",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'ghl_update_custom_field',
        description: 'Update an existing custom field by ID. Can modify name, description, options, and other properties.',
        inputSchema: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'The ID of the custom field to update'
            },
            locationId: {
              type: 'string',
              description: 'GoHighLevel location ID (will use default if not provided)'
            },
            name: {
              type: 'string',
              description: 'Updated field name'
            },
            description: {
              type: 'string',
              description: 'Updated description of the field'
            },
            placeholder: {
              type: 'string',
              description: 'Updated placeholder text for the field'
            },
            showInForms: {
              type: 'boolean',
              description: 'Whether the field should be shown in forms'
            },
            options: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  key: {
                    type: 'string',
                    description: 'Key of the option'
                  },
                  label: {
                    type: 'string',
                    description: 'Label of the option'
                  },
                  url: {
                    type: 'string',
                    description: 'URL associated with the option (only for RADIO type)'
                  },
                },
                required: ['key', 'label']
              },
              description: 'Updated options (replaces all existing options - include all options you want to keep)'
            },
            acceptedFormats: {
              type: 'string',
              enum: ['.pdf', '.docx', '.doc', '.jpg', '.jpeg', '.png', '.gif', '.csv', '.xlsx', '.xls', 'all'],
              description: 'Updated allowed file formats for uploads'
            },
            maxFileLimit: {
              type: 'number',
              description: 'Updated maximum file limit for uploads'
            }
          },
          required: ['id']
        },
        _meta: {
          labels: {
            category: "custom-fields",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'ghl_delete_custom_field',
        description: 'Delete a custom field by ID. This will permanently remove the field and its data.',
        inputSchema: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'The ID of the custom field to delete'
            },
          },
          required: ['id']
        },
        _meta: {
          labels: {
            category: "custom-fields",
            access: "delete",
            complexity: "simple"
          }
        }
      },
      {
        name: 'ghl_get_custom_fields_by_object_key',
        description: 'Get all custom fields and folders for a specific object key (e.g., custom object or company).',
        inputSchema: {
          type: 'object',
          properties: {
            objectKey: {
              type: 'string',
              description: 'Object key to get fields for. Format: "custom_object.{objectKey}" for custom objects. Example: "custom_object.pet"'
            },
            locationId: {
              type: 'string',
              description: 'GoHighLevel location ID (will use default if not provided)'
            },
          },
          required: ['objectKey']
        },
        _meta: {
          labels: {
            category: "custom-fields",
            access: "read",
            complexity: "simple"
          }
        }
      },
      // Custom Field Folder Management Tools
      {
        name: 'ghl_create_custom_field_folder',
        description: 'Create a new custom field folder for organizing fields within an object.',
        inputSchema: {
          type: 'object',
          properties: {
            objectKey: {
              type: 'string',
              description: 'Object key for the folder. Format: "custom_object.{objectKey}" for custom objects. Example: "custom_object.pet"'
            },
            name: {
              type: 'string',
              description: 'Name of the folder'
            },
            locationId: {
              type: 'string',
              description: 'GoHighLevel location ID (will use default if not provided)'
            },
          },
          required: ['objectKey', 'name']
        },
        _meta: {
          labels: {
            category: "custom-fields",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'ghl_update_custom_field_folder',
        description: 'Update the name of an existing custom field folder.',
        inputSchema: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'The ID of the folder to update'
            },
            name: {
              type: 'string',
              description: 'New name for the folder'
            },
            locationId: {
              type: 'string',
              description: 'GoHighLevel location ID (will use default if not provided)'
            },
          },
          required: ['id', 'name']
        },
        _meta: {
          labels: {
            category: "custom-fields",
            access: "write",
            complexity: "simple"
          }
        }
      },
      {
        name: 'ghl_delete_custom_field_folder',
        description: 'Delete a custom field folder. This will also affect any fields within the folder.',
        inputSchema: {
          type: 'object',
          properties: {
            id: {
              type: 'string',
              description: 'The ID of the folder to delete'
            },
            locationId: {
              type: 'string',
              description: 'GoHighLevel location ID (will use default if not provided)'
            },
          },
          required: ['id']
        },
        _meta: {
          labels: {
            category: "custom-fields",
            access: "delete",
            complexity: "simple"
          }
        }
      },
      {
        name: 'export_custom_fields_schema',
        description: 'Export the complete custom-field schema for an object (default: contact) as a portable JSON array. Strips IDs and timestamps so the result can be re-imported into another location to clone the field structure. Solves the agency pain of re-creating 50–200 fields manually for each new sub-account.',
        inputSchema: {
          type: 'object',
          properties: {
            objectKey: { type: 'string', description: 'Object key to export from (default: "contact"). Other examples: "opportunity".' },
            locationId: { type: 'string', description: 'Source location ID. Uses default if not provided.' },
            includeFolders: { type: 'boolean', description: 'Include folder definitions in the export (default: true).' }
          }
        },
        _meta: { labels: { category: "custom-fields", access: "read", complexity: "composite" } }
      },
      {
        name: 'import_custom_fields_schema',
        description: 'Import a custom-field schema (from export_custom_fields_schema) into a target location. Creates folders first, then fields. Skips fields whose `fieldKey` already exists. Returns counts + per-field result. Cross-location replication: pass `locationId` to target a different sub-account than the default. Use `dryRun` to preview.',
        inputSchema: {
          type: 'object',
          properties: {
            schema: { type: 'object', description: 'Schema object from export_custom_fields_schema (contains `fields`, `folders`, `objectKey`).' },
            locationId: { type: 'string', description: 'Target location ID. Uses default if not provided.' },
            dryRun: { type: 'boolean', description: 'If true, list what would be created without making changes.' },
            skipExisting: { type: 'boolean', description: 'If true (default), skip fields whose fieldKey already exists in target.' }
          },
          required: ['schema']
        },
        _meta: { labels: { category: "custom-fields", access: "write", complexity: "composite" } }
      }
    ];
  }

  async executeCustomFieldV2Tool(name: string, args: any): Promise<any> {
    try {
      switch (name) {
        case 'ghl_get_custom_field_by_id': {
          const params: MCPV2GetCustomFieldByIdParams = args;
          const result = await this.apiClient.getCustomFieldV2ById(params.id);
          return {
            success: true,
            data: result.data,
            message: `Custom field/folder retrieved successfully`
          };
        }

        case 'ghl_create_custom_field': {
          const params: MCPV2CreateCustomFieldParams = args;
          const result = await this.apiClient.createCustomFieldV2({
            locationId: params.locationId || this.apiClient.getConfig().locationId,
            name: params.name,
            description: params.description,
            placeholder: params.placeholder,
            showInForms: params.showInForms ?? true,
            options: params.options,
            acceptedFormats: params.acceptedFormats,
            dataType: params.dataType,
            fieldKey: params.fieldKey,
            objectKey: params.objectKey,
            maxFileLimit: params.maxFileLimit,
            allowCustomOption: params.allowCustomOption,
            parentId: params.parentId
          });
          return {
            success: true,
            data: result.data,
            message: `Custom field '${params.fieldKey}' created successfully`
          };
        }

        case 'ghl_update_custom_field': {
          const params: MCPV2UpdateCustomFieldParams = args;
          const result = await this.apiClient.updateCustomFieldV2(params.id, {
            locationId: params.locationId || this.apiClient.getConfig().locationId,
            name: params.name,
            description: params.description,
            placeholder: params.placeholder,
            showInForms: params.showInForms ?? true,
            options: params.options,
            acceptedFormats: params.acceptedFormats,
            maxFileLimit: params.maxFileLimit
          });
          return {
            success: true,
            data: result.data,
            message: `Custom field updated successfully`
          };
        }

        case 'ghl_delete_custom_field': {
          const params: MCPV2DeleteCustomFieldParams = args;
          const result = await this.apiClient.deleteCustomFieldV2(params.id);
          return {
            success: true,
            data: result.data,
            message: `Custom field deleted successfully`
          };
        }

        case 'ghl_get_custom_fields_by_object_key': {
          const params: MCPV2GetCustomFieldsByObjectKeyParams = args;
          const result = await this.apiClient.getCustomFieldsV2ByObjectKey({
            objectKey: params.objectKey,
            locationId: params.locationId || this.apiClient.getConfig().locationId
          });
          return {
            success: true,
            data: result.data,
            message: `Retrieved ${result.data?.fields?.length || 0} fields and ${result.data?.folders?.length || 0} folders for object '${params.objectKey}'`
          };
        }

        case 'ghl_create_custom_field_folder': {
          const params: MCPV2CreateCustomFieldFolderParams = args;
          const result = await this.apiClient.createCustomFieldV2Folder({
            objectKey: params.objectKey,
            name: params.name,
            locationId: params.locationId || this.apiClient.getConfig().locationId
          });
          return {
            success: true,
            data: result.data,
            message: `Custom field folder '${params.name}' created successfully`
          };
        }

        case 'ghl_update_custom_field_folder': {
          const params: MCPV2UpdateCustomFieldFolderParams = args;
          const result = await this.apiClient.updateCustomFieldV2Folder(params.id, {
            name: params.name,
            locationId: params.locationId || this.apiClient.getConfig().locationId
          });
          return {
            success: true,
            data: result.data,
            message: `Custom field folder updated to '${params.name}'`
          };
        }

        case 'ghl_delete_custom_field_folder': {
          const params: MCPV2DeleteCustomFieldFolderParams = args;
          const result = await this.apiClient.deleteCustomFieldV2Folder({
            id: params.id,
            locationId: params.locationId || this.apiClient.getConfig().locationId
          });
          return {
            success: true,
            data: result.data,
            message: `Custom field folder deleted successfully`
          };
        }

        case 'export_custom_fields_schema':
          return await this.exportCustomFieldsSchema(args);
        case 'import_custom_fields_schema':
          return await this.importCustomFieldsSchema(args);

        default:
          throw new Error(`Unknown custom field V2 tool: ${name}`);
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : String(error),
        message: `Failed to execute ${name}`
      };
    }
  }

  /**
   * Export schema for an object's custom fields + folders, stripped of IDs.
   */
  private async exportCustomFieldsSchema(args: any = {}): Promise<any> {
    const objectKey: string = args.objectKey || 'contact';
    const locationId: string = args.locationId || this.apiClient.getConfig().locationId;
    const includeFolders: boolean = args.includeFolders !== false;
    const result = await this.apiClient.getCustomFieldsV2ByObjectKey({ objectKey, locationId });
    if (!result.success) {
      throw new Error(`Failed to fetch custom fields: ${result.error?.message || 'unknown'}`);
    }
    const data: any = result.data || {};
    const rawFields = data.fields || [];
    const rawFolders = data.folders || [];
    const folders = includeFolders ? rawFolders.map((f: any) => ({
      name: f.name,
      objectKey: f.objectKey || objectKey,
      originalId: f.id
    })) : [];
    const fields = rawFields.map((f: any) => ({
      name: f.name,
      description: f.description,
      placeholder: f.placeholder,
      showInForms: f.showInForms ?? true,
      options: f.options,
      acceptedFormats: f.acceptedFormats,
      dataType: f.dataType,
      fieldKey: f.fieldKey,
      objectKey: f.objectKey || objectKey,
      maxFileLimit: f.maxFileLimit,
      allowCustomOption: f.allowCustomOption,
      parentFolderName: includeFolders ? (rawFolders.find((fo: any) => fo.id === f.parentId)?.name || null) : null
    }));
    return {
      success: true,
      schema: {
        objectKey,
        exportedFromLocationId: locationId,
        exportedAt: new Date().toISOString(),
        folders,
        fields
      },
      counts: { folders: folders.length, fields: fields.length },
      message: `Exported ${fields.length} field${fields.length === 1 ? '' : 's'} and ${folders.length} folder${folders.length === 1 ? '' : 's'} for objectKey "${objectKey}".`
    };
  }

  /**
   * Import schema into target location. Folders first, then fields.
   */
  private async importCustomFieldsSchema(args: any): Promise<any> {
    if (!args || !args.schema) throw new Error('import_custom_fields_schema requires a `schema` object.');
    const schema = args.schema;
    const objectKey: string = schema.objectKey || 'contact';
    const locationId: string = args.locationId || this.apiClient.getConfig().locationId;
    const skipExisting: boolean = args.skipExisting !== false;

    const existingResp: any = await this.apiClient.getCustomFieldsV2ByObjectKey({ objectKey, locationId });
    const existingData: any = existingResp?.data || {};
    const existingFieldKeys = new Set((existingData.fields || []).map((f: any) => f.fieldKey));
    const existingFolderNames = new Map<string, string>(((existingData.folders || []) as any[]).map((f: any) => [f.name, f.id]));

    const folderPlan: any[] = [];
    for (const f of (schema.folders || []) as any[]) {
      if (existingFolderNames.has(f.name)) {
        folderPlan.push({ name: f.name, action: 'reuse', folderId: existingFolderNames.get(f.name) });
      } else {
        folderPlan.push({ name: f.name, action: 'create' });
      }
    }
    const fieldPlan: any[] = [];
    for (const f of (schema.fields || []) as any[]) {
      if (skipExisting && existingFieldKeys.has(f.fieldKey)) {
        fieldPlan.push({ fieldKey: f.fieldKey, name: f.name, action: 'skip', reason: 'already exists' });
      } else {
        fieldPlan.push({ fieldKey: f.fieldKey, name: f.name, action: 'create', parentFolderName: f.parentFolderName });
      }
    }

    if (args.dryRun) {
      return {
        success: true,
        dryRun: true,
        folderPlan,
        fieldPlan,
        summary: {
          foldersToCreate: folderPlan.filter(p => p.action === 'create').length,
          foldersReused: folderPlan.filter(p => p.action === 'reuse').length,
          fieldsToCreate: fieldPlan.filter(p => p.action === 'create').length,
          fieldsToSkip: fieldPlan.filter(p => p.action === 'skip').length
        },
        message: `[DRY RUN] Would create ${folderPlan.filter(p => p.action === 'create').length} folders and ${fieldPlan.filter(p => p.action === 'create').length} fields.`
      };
    }

    const folderNameToId = new Map<string, string>(existingFolderNames);
    let foldersCreated = 0;
    const folderFailures: any[] = [];
    for (const f of (schema.folders || []) as any[]) {
      if (folderNameToId.has(f.name)) continue;
      try {
        const r: any = await this.apiClient.createCustomFieldV2Folder({ name: f.name, objectKey, locationId } as any);
        const newId = r?.data?.id || r?.data?._id;
        if (newId) {
          folderNameToId.set(f.name, newId);
          foldersCreated++;
        } else {
          folderFailures.push({ folder: f.name, error: 'no id returned' });
        }
      } catch (e: any) {
        folderFailures.push({ folder: f.name, error: e?.message || String(e) });
      }
    }

    let fieldsCreated = 0;
    let fieldsSkipped = 0;
    const fieldFailures: any[] = [];
    for (const f of (schema.fields || []) as any[]) {
      if (skipExisting && existingFieldKeys.has(f.fieldKey)) {
        fieldsSkipped++;
        continue;
      }
      const parentId = f.parentFolderName ? folderNameToId.get(f.parentFolderName) : undefined;
      try {
        const payload: any = {
          locationId,
          name: f.name,
          description: f.description,
          placeholder: f.placeholder,
          showInForms: f.showInForms ?? true,
          options: f.options,
          acceptedFormats: f.acceptedFormats,
          dataType: f.dataType,
          fieldKey: f.fieldKey,
          objectKey: f.objectKey || objectKey,
          maxFileLimit: f.maxFileLimit,
          allowCustomOption: f.allowCustomOption,
          ...(parentId && { parentId })
        };
        const r: any = await this.apiClient.createCustomFieldV2(payload);
        if (r?.success !== false) fieldsCreated++;
        else fieldFailures.push({ fieldKey: f.fieldKey, error: r?.error?.message || 'unknown' });
      } catch (e: any) {
        fieldFailures.push({ fieldKey: f.fieldKey, error: e?.message || String(e) });
      }
    }

    return {
      success: folderFailures.length === 0 && fieldFailures.length === 0,
      foldersCreated,
      fieldsCreated,
      fieldsSkipped,
      folderFailures: folderFailures.length > 0 ? folderFailures : undefined,
      fieldFailures: fieldFailures.length > 0 ? fieldFailures : undefined,
      targetLocationId: locationId,
      message: `Created ${fieldsCreated} field(s) and ${foldersCreated} folder(s) in location ${locationId}. Skipped ${fieldsSkipped}. ${fieldFailures.length} field failure(s).`
    };
  }
}