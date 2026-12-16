import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { accountDescription } from './resources/account';
import { postDescription } from './resources/post';

export class PostAll implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'PostAll',
		name: 'postAll',
		icon: { light: 'file:postall.svg', dark: 'file:postall.dark.svg' },
		group: ['output'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Schedule posts to Facebook, Instagram, Threads, YouTube, TikTok, X, LinkedIn, Bluesky and Telegram with PostAll',
		defaults: {
			name: 'PostAll',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'postAllApi', required: true }],
		requestDefaults: {
			baseURL: 'https://postall.my/api/v1',
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Post',
						value: 'post',
					},
					{
						name: 'Account',
						value: 'account',
					},
				],
				default: 'post',
			},
			...postDescription,
			...accountDescription,
		],
	};
}
