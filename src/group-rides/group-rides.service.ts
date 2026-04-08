import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GroupRidePost, GroupRideStatus } from './entities/group-ride-post.entity';
import { GroupRideParticipant, ParticipantStatus } from './entities/group-ride-participant.entity';
import { CreateGroupRidePostDto } from './dto/create-group-ride-post.dto';

@Injectable()
export class GroupRidesService {
  constructor(
    @InjectRepository(GroupRidePost)
    private readonly groupRidePostRepository: Repository<GroupRidePost>,
    @InjectRepository(GroupRideParticipant)
    private readonly participantRepository: Repository<GroupRideParticipant>,
  ) {}

  async create(organizerId: string, createDto: CreateGroupRidePostDto): Promise<GroupRidePost> {
    const departureDate = new Date(createDto.departureDate);
    if (departureDate <= new Date()) {
      throw new BadRequestException('Departure date must be in the future');
    }

    const post = this.groupRidePostRepository.create({
      ...createDto,
      organizerId,
      departureDate,
      peopleJoined: 1, // Organizer counts as 1
      status: GroupRideStatus.OPEN,
    });

    return this.groupRidePostRepository.save(post);
  }

  async findAll(status?: GroupRideStatus): Promise<GroupRidePost[]> {
    const where = status ? { status } : {};
    return this.groupRidePostRepository.find({
      where,
      relations: ['organizer', 'participants', 'participants.participant'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<GroupRidePost> {
    const post = await this.groupRidePostRepository.findOne({
      where: { id },
      relations: ['organizer', 'participants', 'participants.participant'],
    });

    if (!post) {
      throw new NotFoundException('Group ride post not found');
    }

    return post;
  }

  async joinPost(postId: string, participantId: string): Promise<GroupRideParticipant> {
    const post = await this.groupRidePostRepository.findOne({
      where: { id: postId },
      relations: ['participants'],
    });

    if (!post) {
      throw new NotFoundException('Group ride post not found');
    }

    if (post.organizerId === participantId) {
      throw new BadRequestException('You cannot join your own post');
    }

    if (post.status !== GroupRideStatus.OPEN) {
      throw new BadRequestException('Post is not open for joining');
    }

    // Check if already joined
    const existingParticipant = await this.participantRepository.findOne({
      where: { groupRidePostId: postId, participantId },
    });

    if (existingParticipant) {
      throw new BadRequestException('You have already joined this post');
    }

    // Check if post is full
    const currentParticipants = post.participants.filter(
      (p) => p.status === ParticipantStatus.APPROVED || p.status === ParticipantStatus.PENDING,
    ).length;

    if (currentParticipants >= post.peopleNeeded) {
      throw new BadRequestException('Post is already full');
    }

    const participant = this.participantRepository.create({
      groupRidePostId: postId,
      participantId,
      status: ParticipantStatus.PENDING,
    });

    const savedParticipant = await this.participantRepository.save(participant);

    // Update people joined count
    await this.updatePeopleJoinedCount(postId);

    return savedParticipant;
  }

  async approveParticipant(
    postId: string,
    participantId: string,
    organizerId: string,
  ): Promise<GroupRideParticipant> {
    const post = await this.groupRidePostRepository.findOne({
      where: { id: postId },
      relations: ['participants'],
    });

    if (!post) {
      throw new NotFoundException('Group ride post not found');
    }

    if (post.organizerId !== organizerId) {
      throw new ForbiddenException('You are not the organizer of this post');
    }

    const participant = await this.participantRepository.findOne({
      where: { id: participantId, groupRidePostId: postId },
    });

    if (!participant) {
      throw new NotFoundException('Participant not found');
    }

    if (participant.status !== ParticipantStatus.PENDING) {
      throw new BadRequestException('Participant is not pending');
    }

    // Check if post is full
    const currentParticipants = post.participants.filter(
      (p) => p.status === ParticipantStatus.APPROVED,
    ).length;

    if (currentParticipants >= post.peopleNeeded) {
      throw new BadRequestException('Post is already full');
    }

    participant.status = ParticipantStatus.APPROVED;
    const savedParticipant = await this.participantRepository.save(participant);

    // Update people joined count and status
    await this.updatePeopleJoinedCount(postId);
    await this.checkAndUpdatePostStatus(postId);

    return savedParticipant;
  }

  async rejectParticipant(
    postId: string,
    participantId: string,
    organizerId: string,
  ): Promise<void> {
    const post = await this.groupRidePostRepository.findOne({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Group ride post not found');
    }

    if (post.organizerId !== organizerId) {
      throw new ForbiddenException('You are not the organizer of this post');
    }

    const participant = await this.participantRepository.findOne({
      where: { id: participantId, groupRidePostId: postId },
    });

    if (!participant) {
      throw new NotFoundException('Participant not found');
    }

    participant.status = ParticipantStatus.REJECTED;
    await this.participantRepository.save(participant);

    await this.updatePeopleJoinedCount(postId);
  }

  async cancelPost(postId: string, organizerId: string): Promise<void> {
    const post = await this.groupRidePostRepository.findOne({
      where: { id: postId },
    });

    if (!post) {
      throw new NotFoundException('Group ride post not found');
    }

    if (post.organizerId !== organizerId) {
      throw new ForbiddenException('You are not the organizer of this post');
    }

    post.status = GroupRideStatus.CANCELLED;
    await this.groupRidePostRepository.save(post);
  }

  async leavePost(postId: string, participantId: string): Promise<void> {
    const participant = await this.participantRepository.findOne({
      where: { groupRidePostId: postId, participantId },
    });

    if (!participant) {
      throw new NotFoundException('You are not a participant of this post');
    }

    participant.status = ParticipantStatus.CANCELLED;
    await this.participantRepository.save(participant);

    await this.updatePeopleJoinedCount(postId);
  }

  async findMyPosts(userId: string): Promise<GroupRidePost[]> {
    return this.groupRidePostRepository.find({
      where: { organizerId: userId },
      relations: ['participants', 'participants.participant'],
      order: { createdAt: 'DESC' },
    });
  }

  async findMyParticipations(userId: string): Promise<GroupRidePost[]> {
    const participations = await this.participantRepository.find({
      where: { participantId: userId },
      relations: ['groupRidePost', 'groupRidePost.organizer'],
    });

    return participations.map((p) => p.groupRidePost);
  }

  private async updatePeopleJoinedCount(postId: string): Promise<void> {
    const post = await this.groupRidePostRepository.findOne({
      where: { id: postId },
      relations: ['participants'],
    });

    if (!post) return;

    const approvedCount = post.participants.filter(
      (p) => p.status === ParticipantStatus.APPROVED,
    ).length;

    post.peopleJoined = approvedCount + 1; // +1 for organizer
    await this.groupRidePostRepository.save(post);
  }

  private async checkAndUpdatePostStatus(postId: string): Promise<void> {
    const post = await this.groupRidePostRepository.findOne({
      where: { id: postId },
      relations: ['participants'],
    });

    if (!post) return;

    if (post.peopleJoined >= post.peopleNeeded && post.status === GroupRideStatus.OPEN) {
      post.status = GroupRideStatus.FULL;
      await this.groupRidePostRepository.save(post);
    }
  }
}
