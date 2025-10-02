import { db } from '../src/lib/db'

async function main() {
  console.log('Seeding database...')

  // Create sample channels
  const generalChannel = await db.channel.create({
    data: {
      name: 'general',
      description: 'General discussion channel',
      isPrivate: false,
    },
  })

  const randomChannel = await db.channel.create({
    data: {
      name: 'random',
      description: 'Random topics and fun',
      isPrivate: false,
    },
  })

  const devChannel = await db.channel.create({
    data: {
      name: 'dev-chat',
      description: 'Development talk and code discussions',
      isPrivate: false,
    },
  })

  // Create sample users
  const user1 = await db.user.create({
    data: {
      email: 'alice@example.com',
      name: 'Alice',
    },
  })

  const user2 = await db.user.create({
    data: {
      email: 'bob@example.com',
      name: 'Bob',
    },
  })

  // Add users to channels
  await db.channelMember.createMany({
    data: [
      { channelId: generalChannel.id, userId: user1.id },
      { channelId: generalChannel.id, userId: user2.id },
      { channelId: randomChannel.id, userId: user1.id },
      { channelId: devChannel.id, userId: user2.id },
    ],
  })

  // Create sample messages
  await db.message.createMany({
    data: [
      {
        content: 'Welcome to the general channel! 🎉',
        channelId: generalChannel.id,
        userId: user1.id,
      },
      {
        content: 'Hey everyone! Excited to be here.',
        channelId: generalChannel.id,
        userId: user2.id,
      },
      {
        content: 'This is a great chat app!',
        channelId: generalChannel.id,
        userId: user1.id,
      },
      {
        content: 'Check out this cool random thought! 🌟',
        channelId: randomChannel.id,
        userId: user1.id,
      },
      {
        content: 'Anyone working on any interesting projects?',
        channelId: devChannel.id,
        userId: user2.id,
      },
    ],
  })

  console.log('Database seeded successfully!')
  console.log('Created channels:', generalChannel.name, randomChannel.name, devChannel.name)
  console.log('Created users:', user1.name, user2.name)
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await db.$disconnect()
  })