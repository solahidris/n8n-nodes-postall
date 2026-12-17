# n8n-nodes-postall

The official n8n nodes for [PostAll](https://postall.my), the social media scheduler. Schedule one post to Facebook, Instagram, Threads, YouTube, TikTok, X, LinkedIn, Bluesky and Telegram from any n8n workflow.

[Installation](#installation) · [Credentials](#credentials) · [Operations](#operations) · [Trigger](#trigger) · [Example](#example) · [Resources](#resources)

## Installation

PostAll is a verified community node. On **n8n Cloud**, search for **PostAll** on the canvas and add it (an admin may need to turn on **Verified Community Nodes** in the Admin Panel and restart the instance).

On self-hosted n8n, open **Settings → Community Nodes → Install** and enter `n8n-nodes-postall`. See n8n's [community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/).

## Credentials

The nodes sign in with a PostAll API key.

1. Sign in to [postall.my](https://postall.my) and open **Settings → API keys**.
2. Create a key (it starts with `pa_`) and copy it.
3. In n8n, add a **PostAll API** credential and paste the key.

n8n checks the key when you save the credential. The key can do everything your PostAll account can, so keep it private. Delete it in PostAll at any time to cut off access.

## Operations

**Post**

- **Create**: save a draft (the default) or schedule a post. Set the caption, and optionally:
  - **Media URLs**: direct https links to up to 10 photos or one video, up to 95 MB each, separated by commas. PostAll downloads them. The link must open the file itself, not a web page.
  - **Accounts** or **Group**: where it goes. Leave both out to use your default group.
  - **Thread**: parts 2, 3, 4… posted as replies on X and Bluesky.
  - **TikTok Privacy**: needed to schedule to TikTok.
  - **Cover Frame**: for videos, the second to use as the cover.
  - **Idempotency Key**: running again with the same key returns the post already made instead of a second one.
- **Get**: a post, with each network's status and link once it is sent.
- **Get Many**: drafts, scheduled, sent or failed posts.
- **Publish**: send a draft now, or schedule it.
- **Delete**: a draft or a scheduled post that hasn't gone out.

**Account**

- **Get Many**: your connected accounts and groups.

Scheduling needs a paid PostAll plan. Drafts work on any plan.

The node can also be used as a tool by n8n's AI Agent.

## Trigger

**PostAll Trigger** checks PostAll on n8n's polling schedule and starts the workflow when a post is **sent** or **fails**. Each post fires once. Use it to log sent posts to a sheet or to get a message when a post fails.

## Example

An RSS feed → PostAll workflow: **RSS Feed Trigger** → **PostAll: Create** with Caption `{{ $json.title }} {{ $json.link }}`, Status *Scheduled*, Scheduled At `{{ $now.plus(1, 'hour') }}`.

## Compatibility

Needs n8n 1.0 or newer.

## Resources

- [PostAll API documentation](https://postall.my/docs)
- [Using PostAll with n8n](https://postall.my/docs/n8n)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- Support: hi@postall.my

## License

[MIT](LICENSE.md)
