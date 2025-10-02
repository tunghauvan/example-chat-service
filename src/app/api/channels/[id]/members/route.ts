import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await request.json()

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    const channelId = params.id

    // Check if user is already a member
    const existingMember = await db.channelMember.findUnique({
      where: {
        channelId_userId: {
          channelId,
          userId
        }
      }
    })

    if (existingMember) {
      return NextResponse.json(
        { error: 'User is already a member of this channel' },
        { status: 400 }
      )
    }

    const channelMember = await db.channelMember.create({
      data: {
        channelId,
        userId
      }
    })

    return NextResponse.json(channelMember, { status: 201 })
  } catch (error) {
    console.error('Error adding channel member:', error)
    return NextResponse.json(
      { error: 'Failed to add channel member' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    const channelId = params.id

    await db.channelMember.delete({
      where: {
        channelId_userId: {
          channelId,
          userId
        }
      }
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error removing channel member:', error)
    return NextResponse.json(
      { error: 'Failed to remove channel member' },
      { status: 500 }
    )
  }
}