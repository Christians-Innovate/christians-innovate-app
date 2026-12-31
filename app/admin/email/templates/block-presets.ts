import type { EmailBlock } from '@/utils/email/blocks'

export interface BlockPreset {
  name: string
  description: string
  blocks: EmailBlock[]
}

export const BLOCK_PRESETS: BlockPreset[] = [
  {
    name: 'Blank',
    description: 'Add each block yourself',
    blocks: [],
  },
  {
    name: 'Newsletter',
    description: 'The week in numbers and highlights',
    blocks: [
      { type: 'badge', text: 'This Week in the Collective', color: 'blue' },
      {
        type: 'hero',
        heading: 'Weekly Update',
        body: "Hi {{user.name}}, here's what happened in the community this week.",
      },
      { type: 'divider' },
      {
        type: 'stats-row',
        stats: [
          { emoji: '🚀', value: '{{digest.launches}}', label: 'Launches' },
          { emoji: '🙏', value: '{{digest.prayers}}', label: 'Prayers' },
          { emoji: '🎉', value: '{{digest.wins}}', label: 'Wins' },
        ],
      },
      {
        type: 'two-column',
        sectionLabel: 'Also this week',
        columns: [
          {
            badge: 'Meeting',
            badgeColor: 'green',
            title: 'Thursday Convening',
            description: 'Join the collective for our weekly discussion.',
            linkText: 'RSVP',
            linkUrl: '{{site_url}}/dashboard',
          },
          {
            badge: 'Bible Year',
            badgeColor: 'purple',
            title: 'Daily Reading',
            description: 'Stay consistent with our community reading plan.',
            linkText: 'Read Today',
            linkUrl: '{{site_url}}/dashboard',
          },
        ],
      },
      {
        type: 'scripture',
        label: 'Fellowship Scripture',
        text: 'Wherefore comfort yourselves together, and edify one another, even as also ye do.',
        reference: '1 Thessalonians 5:11',
      },
    ],
  },
  {
    name: 'Welcome',
    description: 'For new members',
    blocks: [
      { type: 'badge', text: 'Welcome to the Collective', color: 'blue' },
      {
        type: 'hero',
        heading: "You're in, {{user.name}}.",
        body: "We're so glad you're here. Christians Innovate is a community of faith-driven builders, founders, and creatives committed to <strong>redemptive innovation</strong> — boldly building for the next 5, 50, and 500 years.",
      },
      {
        type: 'primary-cta',
        label: 'Go to Your Dashboard →',
        url: '{{site_url}}/dashboard',
      },
      {
        type: 'feature-grid',
        sectionLabel: "Here's what's waiting for you",
        features: [
          {
            emoji: '📖',
            title: 'Bible Year',
            description: 'Read through the Bible as a community with daily guided plans.',
          },
          {
            emoji: '🚀',
            title: 'Launch & Prayer',
            description: "Share what you're building. Get prayer and accountability from the collective.",
          },
          {
            emoji: '🤝',
            title: 'Directory',
            description: 'Connect with fellow innovators, founders, and builders in the network.',
          },
          {
            emoji: '📅',
            title: 'Convenings',
            description: 'Join our Thursday gatherings — live discussions on faith, tech, and business.',
          },
        ],
      },
      {
        type: 'scripture',
        label: 'Our Foundation',
        text: 'Whatever you do, work at it with all your heart, as working for the Lord, not for human masters.',
        reference: 'Colossians 3:23',
      },
    ],
  },
  {
    name: 'Meeting reminder',
    description: 'An invitation to the Thursday convening',
    blocks: [
      { type: 'badge', text: 'Thursday Convening', color: 'blue' },
      {
        type: 'hero',
        heading: '{{meeting.title}}',
        body: "Hi {{user.name}}, you're invited to this week's convening. We'd love to see you there.",
      },
      {
        type: 'detail-card',
        rows: [
          { emoji: '📅', label: 'When', value: '{{meeting.date}} at {{meeting.time}}' },
          { emoji: '💬', label: 'Topic', value: '{{meeting.description}}' },
          { emoji: '🔗', label: 'Where', value: 'Zoom — link below' },
        ],
      },
      {
        type: 'primary-cta',
        label: 'Join the Meeting →',
        url: '{{meeting.zoom_link}}',
      },
      {
        type: 'scripture',
        label: 'Fellowship Scripture',
        text: 'For where two or three gather in my name, there am I with them.',
        reference: 'Matthew 18:20',
      },
    ],
  },
  {
    name: 'Daily reading',
    description: 'A reminder for the day in the reading plan',
    blocks: [
      { type: 'badge', text: 'Bible Year', color: 'purple' },
      {
        type: 'hero',
        heading: 'Day {{day.number}}: {{day.scripture}}',
        body: "Hi {{user.name}}, today's reading for <strong>{{day.title}}</strong> is ready. Take a few minutes to read and reflect with the community.",
      },
      {
        type: 'primary-cta',
        label: 'Read Today →',
        url: '{{day.link}}',
      },
      {
        type: 'scripture',
        label: "Today's Verse",
        text: 'Your word is a lamp for my feet, a light on my path.',
        reference: 'Psalm 119:105',
      },
    ],
  },
]
