import type { Member as PrismaMember, FollowUp as PrismaFollowUp, PrayerRequest as PrismaPrayerRequest, Group as PrismaGroup, Ministry as PrismaMinistry, MemberMinistry as PrismaMemberMinistry, User } from '@prisma/client';

export type Member = PrismaMember & {
  evangelisateur?: Member | null;
  filleuls?: Member[];
  group?: Group | null;
  ministries?: MemberMinistryWithMinistry[];
  followUps?: FollowUp[];
  prayerRequests?: PrayerRequest[];
};

export type FollowUp = PrismaFollowUp & {
  member?: Member;
  suiviPar?: User;
};

export type PrayerRequest = PrismaPrayerRequest & {
  member?: Member;
};

export type Group = PrismaGroup & {
  responsable?: User;
  members?: Member[];
};

export type Ministry = PrismaMinistry & {
  responsable?: User;
  members?: MemberMinistryWithMember[];
};

export type MemberMinistry = PrismaMemberMinistry & {
  member?: Member;
  ministry?: Ministry;
};

export type MemberMinistryWithMinistry = PrismaMemberMinistry & {
  ministry?: Ministry;
};

export type MemberMinistryWithMember = PrismaMemberMinistry & {
  member?: Member;
};
