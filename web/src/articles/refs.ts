import type { Ref } from './types';

// IEEE style. Every entry was opened on 2026-12-29.
export const R = {
  ir8547: { text: 'D. Moody, R. Perlner, A. Regenscheid, A. Robinson, and D. Cooper, “Transition to Post-Quantum Cryptography Standards,” National Institute of Standards and Technology, Gaithersburg, MD, USA, NIST IR 8547, Oct. 2026.', url: 'https://doi.org/10.6028/NIST.IR.8547' },
  nistStatement: { text: 'National Institute of Standards and Technology, “NIST statement on the implications of recent research for cryptographic security,” Dec. 3, 2026.', url: 'https://www.nist.gov/pqc/nist-statement-implications-recent-research-cryptographic-security' },
  fips203: { text: 'National Institute of Standards and Technology, “Module-Lattice-Based Key-Encapsulation Mechanism Standard,” FIPS 203, Aug. 2024.', url: 'https://csrc.nist.gov/pubs/fips/203/final' },
  rfc10024: { text: 'IETF, “Post-Quantum Traditional (PQ/T) Hybrid Key Agreement Mechanisms for TLS 1.3,” RFC 10024, Aug. 2026.', url: 'https://www.rfc-editor.org/rfc/rfc10024' },
  rfc9954: { text: 'D. Stebila, S. Fluhrer, and S. Gueron, “Hybrid Key Exchange in TLS 1.3,” RFC 9954, Jul. 2026.', url: 'https://www.rfc-editor.org/rfc/rfc9954' },
  iana: { text: 'IANA, “Transport Layer Security (TLS) Parameters: TLS Supported Groups.” Accessed: Dec. 29, 2026.', url: 'https://www.iana.org/assignments/tls-parameters/tls-parameters.xhtml' },
  ncscTls: { text: 'National Cyber Security Centre (UK), “Post-quantum updates to our TLS guidance,” Oct. 15, 2026.', url: 'https://www.ncsc.gov.uk/blogs/post-quantum-updates-to-our-tls-guidance' },
  itsm: { text: 'Canadian Centre for Cyber Security, “Roadmap for the migration to post-quantum cryptography for the Government of Canada,” ITSM.40.001, Jun. 2025.', url: 'https://www.cyber.gc.ca/en/guidance/roadmap-migration-post-quantum-cryptography-government-canada-itsm40001' },
  cswp39: { text: 'National Institute of Standards and Technology, “Considerations for Achieving Crypto Agility: Strategies and Practices,” NIST CSWP 39-upd1, Dec. 2025 (updated Jun. 2026).', url: 'https://doi.org/10.6028/NIST.CSWP.39-upd1' },
  cisaOt: { text: 'Cybersecurity and Infrastructure Security Agency, “Post-Quantum Considerations for Operational Technology,” Oct. 2024.', url: 'https://www.cisa.gov/resources-tools/resources/post-quantum-considerations-operational-technology' },
  rfc7228: { text: 'C. Bormann, M. Ersue, and A. Keranen, “Terminology for Constrained-Node Networks,” RFC 7228, May 2014.', url: 'https://www.rfc-editor.org/rfc/rfc7228' },
  sp208: { text: 'D. A. Cooper, D. C. Apon, Q. H. Dang, M. S. Davidson, M. J. Dworkin, and C. A. Miller, “Recommendation for Stateful Hash-Based Signature Schemes,” NIST SP 800-208, Oct. 2020.', url: 'https://doi.org/10.6028/NIST.SP.800-208' },
  cyclonedx: { text: 'OWASP CycloneDX, “Cryptography Bill of Materials (CBOM).” Accessed: Dec. 29, 2026.', url: 'https://cyclonedx.org/capabilities/cbom/' },
  cnsaFaq: { text: 'National Security Agency, “The Commercial National Security Algorithm Suite 2.0 and Quantum Computing FAQ.”', url: 'https://media.defense.gov/2022/Sep/07/2003071836/-1/-1/0/CSI_CNSA_2.0_FAQ_.PDF' },
  nsaSlides: { text: 'M. Stern, “Transitioning National Security Systems to a Post Quantum Future,” National Security Agency, presented Nov. 30, 2022 (hosted by NIST).', url: 'https://csrc.nist.gov/csrc/media/Presentations/2022/transitioning-national-security-systems-to-a-post/images-media/session3-stern-transitioning-national-security-systems-pqc2022.pdf' },
} satisfies Record<string, Ref>;
