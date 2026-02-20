/* eslint-disable @n8n/community-nodes/no-restricted-imports */
import type {
	IDisplayOptions,
	IExecuteFunctions,
	INodeExecutionData,
	INodeProperties,
} from 'n8n-workflow';
import { S3Client, GetObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const showOptions: IDisplayOptions['show'] = {
	operation: ['uploadAFileAndSignUrl'],
	resource: ['file'],
};

export const uploadAFileAndSignUrlProperties: INodeProperties[] = [
	{
		displayName: 'Bucket Name',
		name: 'bucketName',
		type: 'string',
		required: true,
		default: '',
		displayOptions: {
			show: showOptions,
		},
	},
	{
		displayName: 'File Name',
		name: 'fileName',
		type: 'string',
		default: '',
		placeholder: 'hello.txt',
		required: true,
		displayOptions: {
			show: {
				...showOptions,
				binaryData: [false],
			},
		},
	},
	{
		displayName: 'File Name',
		name: 'fileName',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				...showOptions,
				binaryData: [true],
			},
		},
		description: 'If not set the binary data filename will be used',
	},
	{
		displayName: 'Binary File',
		name: 'binaryData',
		type: 'boolean',
		default: true,
		displayOptions: {
			show: showOptions,
		},
		description: 'Whether the data to upload should be taken from binary field',
	},
	{
		displayName: 'File Content',
		name: 'fileContent',
		type: 'string',
		default: '',
		displayOptions: {
			show: {
				...showOptions,
				binaryData: [false],
			},
		},
		placeholder: '',
		description: 'The text content of the file to upload',
	},
	{
		displayName: 'Input Binary Field',
		name: 'binaryPropertyName',
		type: 'string',
		default: 'data',
		required: true,
		displayOptions: {
			show: {
				...showOptions,
				binaryData: [true],
			},
		},
		placeholder: '',
		hint: 'The name of the input binary field containing the file to be uploaded',
	},
	{
		displayName: 'Expiration Time (Seconds)',
		name: 'expirationTime',
		type: 'number',
		default: 3600,
		displayOptions: {
			show: {
				...showOptions,
			},
		},
		description: 'The time in seconds for which the signed URL will be valid',
	},
];

export async function uploadAFileAndSignUrlExecute(
	this: IExecuteFunctions,
): Promise<INodeExecutionData[][]> {
	const credentials = await this.getCredentials('s3').catch(() => null);
	const accessKeyId = credentials?.accessKeyId.toString() ?? '';
	const secretAccessKey = credentials?.secretAccessKey.toString() ?? '';
	const region = credentials?.region.toString() ?? 'us-east-1';
	const forcePathStyle = credentials?.forcePathStyle.valueOf() === true;
	const endpoint = credentials?.endpoint.toString() ?? undefined;

	const s3Client = new S3Client({
		region,
		endpoint,
		forcePathStyle,
		credentials: {
			accessKeyId,
			secretAccessKey,
		},
	});
	const items = this.getInputData();
	const newItems: INodeExecutionData[] = [];

	for (let i = 0; i < items.length; i++) {
		const bucketName = this.getNodeParameter('bucketName', i) as string;
		const isBinaryData = this.getNodeParameter('binaryData', i) as boolean;
		const binaryPropertyName = this.getNodeParameter('binaryPropertyName', i) as string;
		let body: Buffer;
		let fileName: string;
		let mimeType: string | undefined;
		if (isBinaryData) {
			const binaryData = this.helpers.assertBinaryData(i, binaryPropertyName);
			fileName =
				(this.getNodeParameter('fileName', i) as string) ||
				binaryData.fileName ||
				`file-${Date.now()}`;
			mimeType = binaryData.mimeType ?? 'application/octet-stream';
			body = await this.helpers.getBinaryDataBuffer(i, binaryData);
		} else {
			const fileContent = this.getNodeParameter('fileContent', i) as string;
			const fileNameParam = this.getNodeParameter('fileName', i) as string;
			fileName = fileNameParam || `file-${Date.now()}.txt`;
			mimeType = 'text/plain';
			body = Buffer.from(fileContent, 'utf-8');
		}
		const key = fileName;
		const putCommand = new PutObjectCommand({
			Bucket: bucketName,
			Key: key,
			Body: body,
			ContentType: mimeType,
		});
		await s3Client.send(putCommand);

		const getCommand = new GetObjectCommand({
			Bucket: bucketName,
			Key: key,
		});

		const expirationTime = this.getNodeParameter('expirationTime', i) as number;
		const signedUrl = await getSignedUrl(s3Client, getCommand, {
			expiresIn: expirationTime,
		});
		newItems.push({
			json: {
				signedUrl,
			},
		});
	}
	return [newItems];
}
