import {
	NodeConnectionTypes,
	type IDataObject,
	type INodeExecutionData,
	type INodeType,
	type INodeTypeDescription,
	type IPollFunctions,
} from 'n8n-workflow';

const SEEN_MAX = 500;

export class PostAllTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'PostAll Trigger',
		name: 'postAllTrigger',
		icon: { light: 'file:postall.svg', dark: 'file:postall.dark.svg' },
		group: ['trigger'],
		version: 1,
		subtitle: '={{$parameter["event"] === "failed" ? "Post failed" : "Post sent"}}',
		description: 'Starts the workflow when a PostAll post goes out, or fails',
		defaults: {
			name: 'PostAll Trigger',
		},
		polling: true,
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'postAllApi', required: true }],
		properties: [
			{
				displayName: 'Event',
				name: 'event',
				type: 'options',
				options: [
					{
						name: 'Post Sent',
						value: 'sent',
						description: 'A post went out (to every network, or to some of them)',
					},
					{
						name: 'Post Failed',
						value: 'failed',
						description: 'A post failed on one or more networks',
					},
				],
				default: 'sent',
			},
		],
	};

	async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
		const event = this.getNodeParameter('event') as string;
		const state = this.getWorkflowStaticData('node') as { seen?: string[] };

		const res = (await this.helpers.httpRequestWithAuthentication.call(this, 'postAllApi', {
			method: 'GET',
			url: 'https://postall.my/api/v1/posts',
			qs: { status: event, limit: 50 },
			json: true,
		})) as { posts?: IDataObject[] };
		const posts = res.posts ?? [];

		// "Fetch test event": the latest post, without changing what has been seen.
		if (this.getMode() === 'manual') {
			return posts.length ? [this.helpers.returnJsonArray(posts.slice(0, 1))] : null;
		}

		const ids = posts.map((p) => String(p.id));
		// First run: remember what is there already, so old posts don't fire.
		if (!state.seen) {
			state.seen = ids;
			return null;
		}
		const seen = new Set(state.seen);
		const fresh = posts.filter((p) => !seen.has(String(p.id)));
		state.seen = [...ids, ...state.seen.filter((id) => !ids.includes(id))].slice(0, SEEN_MAX);
		return fresh.length ? [this.helpers.returnJsonArray(fresh.reverse())] : null;
	}
}
