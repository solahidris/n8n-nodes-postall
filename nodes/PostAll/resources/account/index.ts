import type { INodeProperties } from 'n8n-workflow';

const showOnlyForAccounts = {
	resource: ['account'],
};

export const accountDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForAccounts,
		},
		options: [
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many accounts',
				description: 'Get the social accounts connected to PostAll',
				routing: {
					request: {
						method: 'GET',
						url: '/accounts',
					},
					output: {
						postReceive: [
							{
								type: 'rootProperty',
								properties: {
									property: 'accounts',
								},
							},
						],
					},
				},
			},
		],
		default: 'getAll',
	},
];
