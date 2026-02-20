import {
	NodeConnectionTypes,
	type IExecuteFunctions,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
} from 'n8n-workflow';
import { fileExecutes, fileProperties } from './resources/file';

const map: Record<
	string,
	Record<string, (this: IExecuteFunctions) => Promise<INodeExecutionData[][]>>
> = {
	file: fileExecutes,
};

export class S3Helper implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'S3 Helper',
		name: 's3Helper',
		// eslint-disable-next-line n8n-nodes-base/node-class-description-icon-not-svg, @n8n/community-nodes/icon-validation
		icon: 'file:../../icons/s3.png',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with S3 Helper API',
		defaults: {
			name: 'S3 Helper',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				// eslint-disable-next-line @n8n/community-nodes/no-credential-reuse
				name: 's3',
				required: true,
			},
		],
		requestDefaults: {},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'File',
						value: 'file',
					},
				],
				default: 'file',
			},

			...fileProperties,
		],
		usableAsTool: true,
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;
		const executeFunction = map[resource]?.[operation];

		if (executeFunction) {
			return await executeFunction.call(this);
		}
		// For other operations, use the default routing behavior
		return [await this.helpers.returnJsonArray(items)];
	}
}
