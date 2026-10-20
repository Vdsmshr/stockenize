import type { DesignAssetsData } from '../types'

export const designAssets = {
  equityOwnershipHero: {
    src: new URL('../../design/elegant_3d_abstract_geometric_visual_representing_indonesian_equity_ownership/screen.png', import.meta.url).href,
    alt: 'Violet IDX equity tokens linked by a transparent digital ownership ledger',
  },
  investorPortrait: {
    src: new URL('../../design/professional_headshot_portrait_of_a_young_indonesian_male_fintech_professional/screen.png', import.meta.url).href,
    alt: 'Investor profile portrait of a young Indonesian finance professional',
  },
  equityLogos: {
  "BBCA": {
    "src": "https://lh3.googleusercontent.com/aida-public/AB6AXuDjhKjggNRpLO8rjvaVCkQdWM318hJCv769hGzBh2S1h4sDM8F8HkjM2lV7a2qT5hQwH8aNxIjnt283nzFdY6rakFmhH7tcv3BZ2l1Hfp2HfEvQSxg_5kn1Nh01bPGGxKKgFuZ9ixB1F__SQQaPmAKi1Tb9W-tIyvWY1_Ru4ZwSsXGY15jeMQBq0zxyXWpjXtI3iO4NGnAawCX4E07X6jzDMlIrKI9cVk308GRWNQMNnLd8wVL-2k7m",
    "alt": "Official clean minimalist corporate crest logo of Bank Central Asia in deep royal navy and crisp white colors, flat vector fintech style"
  },
  "BBRI": {
    "src": "https://lh3.googleusercontent.com/aida-public/AB6AXuCny0aeOSoL-rchcmSaZ-5sZUTIVctKVJlXXnqQ2Csp1Vj7-E_dH9mIe5kYQDOQpeSeapBk1EKV6fnITb09G1Gpab4YHwud-f3Q_jQz-ALTthkIA_x8rjuozB2yZKbV-q96_FK0EI3Z_QXKTj363wlm-s70I1WynREnKuaoTapulJxAHCIYjhIKjYUhb1VO68JGrYEk98FiSXPr7PQPWUE2q-KFTcWkbtkxd6AUBRHGno4ivHUa_Xi6",
    "alt": "Modern emblem symbol for Bank Rakyat Indonesia with geometric interlocking shapes in deep ocean blue and energetic orange, clean fintech branding"
  },
  "TLKM": {
    "src": "https://lh3.googleusercontent.com/aida-public/AB6AXuCOFPaVKEqtxE_zYokcg4-E5wyvcAtyHx9r4mJ7pUFeXQl9CqKJb4sP7IoxgKLpHTRRladkEE-JMt-DcfDg5hriJ5FRF81Q2BwIgOqzk9CApJPkRn20CKCGcHWEgZSf_0f5c6o0rMAyRIn8MYGbnJWa-KSXRyxw0uAxA3JDiujW8jkDbujqr8mQGJWxG9aef2mOiz5y4xTaLSLX8kaoV2PbSvmIqn4cQSSg_djf76muaGewyrd7oaOq",
    "alt": "Sleek corporate brand mark of Telkom Indonesia featuring stylized red and gray abstract telecommunication wings on pure white background"
  },
  "GOTO": {
    "src": "https://lh3.googleusercontent.com/aida-public/AB6AXuCjj4izGhiemJuOttoPqI9kCSVO8MkGbTqfIuezr_sw3JZ6Kx0eYWkO4J4_a34ik1AWcI2BjnIjOtYgQznFwLrl2Me8-uuSQ3uMfhwhzjXOn_08_loybJMSaOP8i2ozgD-JHVUNVEqU3sM_IlyFrzmuQeX_JeHkulAa30ickKmd6sHzXAc0jQnsDx4KZSchpdueanaMtwvF_TXQXbbfSczK_lGF-kMR1qLlEy0qSSdnk3IMYJ3k6JS6",
    "alt": "Iconic digital green app branding badge for GoTo Gojek Tokopedia tech company, sleek modern mobile aesthetic on pure white"
  }
},
} as const satisfies DesignAssetsData
