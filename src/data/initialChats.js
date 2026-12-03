export const INITIAL_CHATS = [
  {
    id: 'circle-hangout',
    name: 'Weekend Circle',
    type: 'group',
    color: '#D97757',
    initials: 'WC',
    status: 'online',
    subtitle: '4 friends · Maya, Liam, Priya, You',
    unread: 2,
    messages: [
      {
        id: 'm1',
        sender: 'Maya',
        isMe: false,
        text: 'Hey everyone! Are we still on for coffee and a walk by the lake this Saturday morning?',
        time: '10:14 AM',
        reactions: ['❤️']
      },
      {
        id: 'm2',
        sender: 'Liam',
        isMe: false,
        text: 'Count me in! I can bring my camera too.',
        time: '10:18 AM',
        reactions: []
      },
      {
        id: 'm3',
        sender: 'Priya',
        isMe: false,
        text: '10:00 AM at the corner bakery works best for me.',
        time: '10:22 AM',
        reactions: ['👍']
      }
    ]
  },
  {
    id: 'maya-lin',
    name: 'Maya Lin',
    type: 'direct',
    color: '#6C8A72',
    initials: 'ML',
    status: 'online',
    subtitle: 'Online now',
    unread: 1,
    messages: [
      {
        id: 'm4',
        sender: 'Maya Lin',
        isMe: false,
        text: 'Just finished reading that book you recommended. The ending caught me completely off guard!',
        time: 'Yesterday',
        reactions: ['✨']
      }
    ]
  },
  {
    id: 'liam-carter',
    name: 'Liam Carter',
    type: 'direct',
    color: '#5B768A',
    initials: 'LC',
    status: 'away',
    subtitle: 'Last seen 18m ago',
    unread: 0,
    messages: [
      {
        id: 'm5',
        sender: 'You',
        isMe: true,
        text: 'Did you get the playlist link I sent over?',
        time: 'Yesterday',
        reactions: []
      },
      {
        id: 'm6',
        sender: 'Liam Carter',
        isMe: false,
        text: 'Yes! Been listening to it all morning while sketching.',
        time: 'Yesterday',
        reactions: ['👍']
      }
    ]
  },
  {
    id: 'priya-sharma',
    name: 'Priya Sharma',
    type: 'direct',
    color: '#9C6F5C',
    initials: 'PS',
    status: 'online',
    subtitle: 'Online now',
    unread: 0,
    messages: [
      {
        id: 'm7',
        sender: 'Priya Sharma',
        isMe: false,
        text: 'Let me know once you arrive—I grabbed us a quiet table near the window.',
        time: 'Mon',
        reactions: []
      }
    ]
  }
];

export const SMART_REPLIES = [
  'That sounds wonderful! Let’s definitely do that.',
  'Got it — I’ll keep an eye out and ping you shortly.',
  'Haha, totally agree with you on that!',
  'I’m free around 5 PM if you want to catch up then.',
  'Love that idea. Count me in!'
];
