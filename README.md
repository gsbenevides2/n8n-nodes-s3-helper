# n8n-nodes-s3-helper

This is an n8n community node. It lets you interact with AWS S3 (or S3-compatible storage) to upload files and generate signed URLs in your n8n workflows.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

[Installation](#installation)  
[Operations](#operations)  
[Credentials](#credentials)  
[Compatibility](#compatibility)  
[Usage](#usage)  
[Resources](#resources)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation.

### Manual installation

This package is published to GitHub Packages. You need to configure npm to use GitHub Packages for the `@gsbenevides2` scope:

```bash
npm config set @gsbenevides2:registry https://npm.pkg.github.com
```

Then install the package:

```bash
npm install @gsbenevides2/n8n-nodes-s3-helper
```

Alternatively, you can create a `.npmrc` file in your project root:

```
@gsbenevides2:registry=https://npm.pkg.github.com
```

## Operations

### File

- **Upload a File and Sign URL** - Upload a file to S3 and generate a signed URL for secure access

The operation supports:

- **Binary Data Upload**: Upload files from binary data fields (images, documents, etc.)
- **Text Content Upload**: Upload text content as files
- **Configurable Expiration**: Set custom expiration time for signed URLs (default: 3600 seconds)
- **Custom File Names**: Specify custom file names or use original binary data filenames
- **MIME Type Detection**: Automatic content type detection for proper file handling

## Credentials

This node uses the standard **Amazon S3** credentials that are built into n8n.

### Setting up S3 credentials

1. In your AWS Console, create an IAM user with S3 access
2. Generate Access Key ID and Secret Access Key
3. In n8n, create a new **Amazon S3** credential
4. Configure the following:
   - **Access Key ID**: Your AWS access key
   - **Secret Access Key**: Your AWS secret key
   - **Region**: Your S3 bucket region (e.g., `us-east-1`)
   - **Custom Endpoint** (optional): For S3-compatible services like MinIO
   - **Force Path Style** (optional): Enable for S3-compatible services

### Required S3 Permissions

Your IAM user needs the following permissions:

```json
{
	"Version": "2012-10-17",
	"Statement": [
		{
			"Effect": "Allow",
			"Action": ["s3:PutObject", "s3:GetObject"],
			"Resource": "arn:aws:s3:::your-bucket-name/*"
		}
	]
}
```

## Compatibility

Compatible with n8n@1.60.0 or later

## Usage

### Example: Upload Binary File and Get Signed URL

1. Add the **S3 Helper** node to your workflow
2. Configure your S3 credentials
3. Set the **Bucket Name**
4. Enable **Binary File** option
5. Specify the **Input Binary Field** name (e.g., "data")
6. Set **Expiration Time** in seconds (optional, default: 3600)
7. Execute the node

The node will upload the file to S3 and return a signed URL for secure access.

### Example: Upload Text Content

1. Add the **S3 Helper** node to your workflow
2. Configure your S3 credentials
3. Set the **Bucket Name**
4. Disable **Binary File** option
5. Enter **File Name** (e.g., "document.txt")
6. Add your **File Content** in the text field
7. Set **Expiration Time** in seconds (optional)
8. Execute the node

### Example: Process Multiple Files

The node processes each input item separately, so you can upload multiple files in a single execution. Each file will be uploaded to S3 and you'll receive a signed URL for each one.

### Output Format

The node returns the following data for each uploaded file:

```json
{
	"signedUrl": "https://your-bucket.s3.amazonaws.com/filename.ext?signature=..."
}
```

## Use Cases

- **File Storage**: Upload files from workflows to S3 for permanent storage
- **Temporary Access**: Generate time-limited URLs for secure file sharing
- **File Processing**: Store processed files and provide download links
- **Media Management**: Upload images, videos, or documents and get shareable URLs
- **Backup Solutions**: Store workflow outputs and generated reports
- **API Integration**: Upload files received from APIs and generate access URLs

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [AWS S3 documentation](https://docs.aws.amazon.com/s3/)
- [AWS S3 API reference](https://docs.aws.amazon.com/AmazonS3/latest/API/)
- [AWS SDK for JavaScript v3 - S3 Client](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/Package/-aws-sdk-client-s3/)

## License

[MIT](LICENSE)

## Author

Guilherme da Silva Benevides (git@gui.dev.br)
