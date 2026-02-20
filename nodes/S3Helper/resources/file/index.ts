import {
	IDisplayOptions,
	IExecuteFunctions,
	INodeExecutionData,
	INodeProperties,
} from 'n8n-workflow';
import {
	uploadAFileAndSignUrlExecute,
	uploadAFileAndSignUrlProperties,
} from './UploadAFileAndSignUrl';

const showOptions: IDisplayOptions['show'] = {
	resource: ['file'],
};

export const fileExecutes: Record<
	string,
	(this: IExecuteFunctions) => Promise<INodeExecutionData[][]>
> = {
	uploadAFileAndSignUrl: uploadAFileAndSignUrlExecute,
};

export const fileProperties: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOptions,
		},
		options: [
			{
				name: 'Upload a File and Sign URL',
				value: 'uploadAFileAndSignUrl',
			},
		],
		default: 'uploadAFileAndSignUrl',
	},
	...uploadAFileAndSignUrlProperties,
];
