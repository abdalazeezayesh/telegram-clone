
export type SampleGroup1822 = {
  description: string;
  memberIds: string[];
  adminId: string;
};

// Fictional members for the two sample groups.
// Newly created groups use the actual selected contacts.

export const SAMPLE_GROUPS1822: Record<
  string,
  SampleGroup1822
> = {
  g01: {
    description:
      'A demo group for React Native and mobile development.',
    memberIds: ['c01', 'c03', 'c04'],
    adminId: 'c01',
  },

  g02: {
    description:
      'A demo university group for sharing projects and notes.',
    memberIds: ['c02', 'c03', 'c05'],
    adminId: 'c03',
  },
};
