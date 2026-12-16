import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class PostAllApi implements ICredentialType {
	name = 'postAllApi';

	displayName = 'PostAll API';

	icon: Icon = { light: 'file:../nodes/PostAll/postall.svg', dark: 'file:../nodes/PostAll/postall.dark.svg' };

	documentationUrl = 'https://postall.my/docs/authentication';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description: 'Create one in PostAll under Settings → API keys. It starts with pa_.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://postall.my/api/v1',
			url: '/me',
		},
	};
}
