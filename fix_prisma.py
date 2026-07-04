import re

with open('prisma/schema.prisma', 'r') as f:
    content = f.read()

# Models
content = re.sub(r'model (ReferralProgram|Referral)DailyStat', r'model ReferralDailyStat', content)
content = re.sub(r'model (ReferralProgram|Referral)Transaction', r'model ReferralTransaction', content)
content = re.sub(r'model (ReferralProgram|Referral)Commission', r'model ReferralCommission', content)

# Field types in ReferralProgram
content = re.sub(r'dailyStats\s+(ReferralProgram|Referral)DailyStat\[\]', r'dailyStats            ReferralDailyStat[]', content)
content = re.sub(r'referralTransactions\s+(ReferralProgram|Referral)Transaction\[\]', r'referralTransactions ReferralTransaction[]', content)

# Reverse relations
content = re.sub(r'referral\s+(ReferralProgram|Referral)\s+@relation', r'referral        ReferralProgram @relation', content)

with open('prisma/schema.prisma', 'w') as f:
    f.write(content)
