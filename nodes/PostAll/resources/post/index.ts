import type { INodeProperties } from 'n8n-workflow';

const TIKTOK_PRIVACY = [
	{ name: 'Everyone', value: 'PUBLIC_TO_EVERYONE' },
	{ name: 'Friends', value: 'MUTUAL_FOLLOW_FRIENDS' },
	{ name: 'Followers', value: 'FOLLOWER_OF_CREATOR' },
	{ name: 'Only Me', value: 'SELF_ONLY' },
];

// A date picked in n8n has no time zone: read it in the workflow's time zone and send it with its offset.
const inWorkflowZone = '={{ $value ? DateTime.fromISO($value, { zone: $now.zoneName }).toISO() : undefined }}';

const show = (operation: string[]) => ({ resource: ['post'], operation });

export const postDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: { resource: ['post'] },
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Create a post',
				description: 'Schedule a post, or save it as a draft to check in PostAll first',
				routing: {
					request: {
						method: 'POST',
						url: '/posts',
					},
				},
			},
			{
				name: 'Delete',
				value: 'delete',
				action: 'Delete a post',
				description: 'Delete a draft or a scheduled post that has not gone out yet',
				routing: {
					request: {
						method: 'DELETE',
						url: '=/posts/{{ encodeURIComponent($parameter.postId) }}',
					},
				},
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get a post',
				description: 'Get a post, with each network’s status and link once it is sent',
				routing: {
					request: {
						method: 'GET',
						url: '=/posts/{{ encodeURIComponent($parameter.postId) }}',
					},
				},
			},
			{
				name: 'Get Many',
				value: 'getAll',
				action: 'Get many posts',
				description: 'List drafts, scheduled, sent or failed posts',
				routing: {
					request: {
						method: 'GET',
						url: '/posts',
					},
					output: {
						postReceive: [
							{
								type: 'rootProperty',
								properties: {
									property: 'posts',
								},
							},
						],
					},
				},
			},
			{
				name: 'Publish',
				value: 'publish',
				action: 'Publish a draft',
				description: 'Send a draft now, or schedule it',
				routing: {
					request: {
						method: 'POST',
						url: '=/posts/{{ encodeURIComponent($parameter.postId) }}/publish',
					},
				},
			},
		],
		default: 'create',
	},

	// ------------------------------------------------------------------ create
	{
		displayName: 'Caption',
		name: 'caption',
		type: 'string',
		typeOptions: { rows: 4 },
		default: '',
		displayOptions: { show: show(['create']) },
		description: 'The text, used on every network. A post needs a caption, media or both.',
		routing: { send: { type: 'body', property: 'caption' } },
	},
	{
		displayName: 'Status',
		name: 'status',
		type: 'options',
		options: [
			{
				name: 'Draft',
				value: 'draft',
				description: 'Saved in PostAll for you to check and publish',
			},
			{
				name: 'Scheduled',
				value: 'scheduled',
				description: 'Goes out on its own at the scheduled time (needs a paid plan)',
			},
		],
		default: 'draft',
		displayOptions: { show: show(['create']) },
		routing: { send: { type: 'body', property: 'status' } },
	},
	{
		displayName: 'Scheduled At',
		name: 'scheduledAt',
		type: 'dateTime',
		default: '',
		required: true,
		displayOptions: { show: { ...show(['create']), status: ['scheduled'] } },
		description: 'When to post, in the workflow’s time zone',
		routing: { send: { type: 'body', property: 'scheduledAt', value: inWorkflowZone } },
	},
	{
		displayName: 'Additional Fields',
		name: 'additionalFields',
		type: 'collection',
		placeholder: 'Add Field',
		default: {},
		displayOptions: { show: show(['create']) },
		options: [
			{
				displayName: 'Account Names or IDs',
				name: 'accountIds',
				type: 'multiOptions',
				typeOptions: {
					loadOptions: {
						routing: {
							request: { method: 'GET', url: '/accounts' },
							output: {
								postReceive: [
									{ type: 'rootProperty', properties: { property: 'accounts' } },
									{
										type: 'setKeyValue',
										properties: {
											name: '={{ $responseItem.name }} ({{ $responseItem.network }})',
											value: '={{ $responseItem.id }}',
										},
									},
									{ type: 'sort', properties: { key: 'name' } },
								],
							},
						},
					},
				},
				default: [],
				description:
					'Post to exactly these accounts. Leave out to use your default group. Choose from the list, or specify IDs using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
				routing: { send: { type: 'body', property: 'accountIds' } },
			},
			{
				displayName: 'Cover Frame (Seconds)',
				name: 'coverSeconds',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description: 'Videos only: the second of the video to use as the cover',
				routing: { send: { type: 'body', property: 'cover.seconds' } },
			},
			{
				displayName: 'Group Name or ID',
				name: 'group',
				type: 'options',
				typeOptions: {
					loadOptions: {
						routing: {
							request: { method: 'GET', url: '/accounts' },
							output: {
								postReceive: [
									{ type: 'rootProperty', properties: { property: 'groups' } },
									{
										type: 'setKeyValue',
										properties: {
											name: '={{ $responseItem.name }}',
											value: '={{ $responseItem.id }}',
										},
									},
									{ type: 'sort', properties: { key: 'name' } },
								],
							},
						},
					},
				},
				default: '',
				description:
					'Post to the accounts in this group. Ignored when accounts are picked. Choose from the list, or specify an ID using an <a href="https://docs.n8n.io/code/expressions/">expression</a>.',
				routing: { send: { type: 'body', property: 'group' } },
			},
			{
				displayName: 'Idempotency Key',
				name: 'idempotencyKey',
				type: 'string',
				default: '',
				description:
					'Any unique text for this post (up to 128 characters). Running again with the same key returns the post already made instead of a second one.',
				routing: { send: { type: 'body', property: 'idempotencyKey' } },
			},
			{
				displayName: 'Media URLs',
				name: 'mediaUrls',
				type: 'string',
				default: '',
				placeholder: 'https://example.com/photo1.jpg, https://example.com/photo2.jpg',
				description:
					'Direct https links to up to 10 photos or one video (up to 95 MB each), separated by commas. The link must open the file itself, not a web page.',
				routing: { send: { type: 'body', property: 'mediaUrls' } },
			},
			{
				displayName: 'Thread',
				name: 'thread',
				type: 'string',
				typeOptions: { multipleValues: true },
				default: [],
				description: 'Parts 2, 3, 4… posted as replies under the main post on X and Bluesky',
				routing: { send: { type: 'body', property: 'thread' } },
			},
			{
				displayName: 'TikTok Privacy',
				name: 'tiktokPrivacy',
				type: 'options',
				options: TIKTOK_PRIVACY,
				default: 'PUBLIC_TO_EVERYONE',
				description: 'Who can see it on TikTok. Needed to schedule to TikTok.',
				routing: { send: { type: 'body', property: 'tiktok.privacy' } },
			},
		],
	},

	// ------------------------------------------------------------------ get, delete, publish
	{
		displayName: 'Post ID',
		name: 'postId',
		type: 'string',
		default: '',
		required: true,
		displayOptions: { show: show(['get', 'delete', 'publish']) },
		description: 'The ID of the post, as Create or Get Many returns it',
	},
	{
		displayName: 'When',
		name: 'when',
		type: 'options',
		options: [
			{ name: 'Now', value: 'now' },
			{ name: 'At a Time', value: 'scheduled' },
		],
		default: 'now',
		displayOptions: { show: show(['publish']) },
		routing: { send: { type: 'body', property: 'when' } },
	},
	{
		displayName: 'Scheduled At',
		name: 'publishAt',
		type: 'dateTime',
		default: '',
		displayOptions: { show: { ...show(['publish']), when: ['scheduled'] } },
		description: 'When to post, in the workflow’s time zone. Leave empty to use the time saved on the draft.',
		routing: { send: { type: 'body', property: 'scheduledAt', value: inWorkflowZone } },
	},
	{
		displayName: 'TikTok Privacy',
		name: 'publishTiktokPrivacy',
		type: 'options',
		options: [{ name: 'Keep the Draft’s Setting', value: '' }, ...TIKTOK_PRIVACY],
		default: '',
		displayOptions: { show: show(['publish']) },
		description: 'Who can see it on TikTok, when the post goes to TikTok',
		routing: {
			send: { type: 'body', property: 'tiktok', value: '={{ $value ? { privacy: $value } : undefined }}' },
		},
	},

	// ------------------------------------------------------------------ get many
	{
		displayName: 'Status',
		name: 'listStatus',
		type: 'options',
		options: [
			{ name: 'Draft', value: 'draft' },
			{ name: 'Failed', value: 'failed' },
			{ name: 'Scheduled', value: 'scheduled' },
			{ name: 'Sent', value: 'sent' },
		],
		default: 'scheduled',
		displayOptions: { show: show(['getAll']) },
		routing: { send: { type: 'query', property: 'status' } },
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: { minValue: 1, maxValue: 200 },
		default: 50,
		displayOptions: { show: show(['getAll']) },
		description: 'Max number of results to return',
		routing: { send: { type: 'query', property: 'limit' } },
	},
];
