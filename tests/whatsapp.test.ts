import { buildEnquiryMessage, membershipEnquiryLink, whatsappLink } from '../src/lib/whatsapp';

describe('whatsappLink', () => {
  it('targets the verified number with an encoded default message', () => {
    const link = whatsappLink();
    expect(link.startsWith('https://wa.me/919848884752?text=')).toBe(true);
    expect(decodeURIComponent(link.split('text=')[1] ?? '')).toContain('WILDHUB Gym');
  });

  it('URL-encodes newlines, symbols and punctuation', () => {
    const link = whatsappLink('Fees ₹? Line1\nLine2 & more');
    expect(link).not.toContain('\n');
    expect(link).not.toContain('₹');
    expect(decodeURIComponent(link.split('text=')[1] ?? '')).toBe('Fees ₹? Line1\nLine2 & more');
  });

  it('falls back to the default message for blank input', () => {
    expect(whatsappLink('   ')).toBe(whatsappLink());
  });
});

describe('buildEnquiryMessage', () => {
  it('composes a complete enquiry', () => {
    const msg = buildEnquiryMessage({
      name: ' Alex ',
      goal: 'Build muscle / strength',
      preferredTime: 'Early morning (5–8 AM)',
      message: 'Near SRKR, student.',
    });
    expect(msg).toContain("I'm Alex.");
    expect(msg).toContain('My goal: Build muscle / strength.');
    expect(msg).toContain('Preferred workout time: Early morning (5–8 AM).');
    expect(msg).toContain('Message: Near SRKR, student.');
  });

  it('omits the optional message line when empty', () => {
    const msg = buildEnquiryMessage({
      name: 'Asha',
      goal: 'General fitness',
      preferredTime: 'Not sure yet',
    });
    expect(msg).not.toContain('Message:');
  });
});

describe('membershipEnquiryLink', () => {
  it('monthly carries the owner-published price, negotiable', () => {
    const link = membershipEnquiryLink('a monthly membership');
    const text = decodeURIComponent(link.split('text=')[1] ?? '');
    expect(text).toContain('monthly membership');
    expect(text).toContain('₹2,000/month, negotiable');
  });

  it('other intents are negotiable with no invented total', () => {
    for (const intent of [
      'a quarterly membership',
      'an annual membership',
      'a student membership',
      'personal training',
    ]) {
      const text = decodeURIComponent(membershipEnquiryLink(intent).split('text=')[1] ?? '');
      expect(text).toContain(intent);
      expect(text).toMatch(/negotiable/);
      expect(text).not.toMatch(/₹/);
    }
  });

  it('default and enquiry messages carry the monthly price', () => {
    const def = decodeURIComponent(whatsappLink().split('text=')[1] ?? '');
    expect(def).toContain('₹2,000/month, negotiable');
    const msg = buildEnquiryMessage({
      name: 'Asha',
      goal: 'General fitness',
      preferredTime: 'Not sure yet',
    });
    expect(msg).toContain('₹2,000/month, negotiable');
  });
});
