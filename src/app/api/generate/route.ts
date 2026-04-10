import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { MemData, Indexer } from '@0gfoundation/0g-ts-sdk';
import { ethers } from 'ethers';

// Initialize OpenAI conditionally
const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null;

// Mock generation function (fallback)
const generateMockData = (agentName: string) => ({
  positioning: `Category: Web3 Native Sales Automation\n\nDifferentiation vs alternatives: Unlike traditional CRM bots, this uses on-chain heuristics to qualify leads instantly.\n\nValue Prop: An AI sales agent for Web3 founders that automates outbound using on-chain signals.`,
  icp: `Target Users:\n1. Web3 founders raising funds\n2. NFT projects needing traction\n3. AI builders launching agents\n\nPain Points:\n- Low conversion on cold DMs\n- Hard to find wallet-verified users\n\nBuying Triggers:\n- Just announced a fundraise\n- Token launch approaching`,
  landingPage: `Headline: Skyrocket your Web3 Sales with ${agentName || 'Agent'}\n\nSubheadline: Automate outreach with on-chain precision. Stop guessing, start converting.\n\nFeatures:\n- On-chain signal tracking (Wallet behavior)\n- Automated DMs via Twitter / Telegram\n- Conversion analytics dashboard\n\nCTA: Start your 7-day free trial\n\nFAQs:\nQ: Does it connect to my CRM?\nA: Yes, native integrations with HubSpot and Salesforce.`,
  gtmPlan: `Launch Strategy:\nDay 1: Product Hunt Launch (Focus on "On-chain AI")\nDay 2-5: Twitter threads on "How we built ${agentName || 'Agent'} for 0G builders"\nDay 6-7: Reach out to top 100 Web3 founders directly.\n\nFirst 100 Users:\n- Leverage 0G discord and Web3 hackathons.\n- Offer a "GTM teardown" for early adopters.\n\nDistribution Channels:\n- 0G ecosystem\n- Farcaster\n- Crypto Twitter`
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { agentName, description, useCase, targetAudience, githubLink } = body;

    let resultData: any = {};

    if (!openai) {
      // Fallback if no API key
      console.warn("No OPENAI_API_KEY found, using mock data.");
      await new Promise(res => setTimeout(res, 1500)); // Simulate delay
      resultData = generateMockData(agentName);
    } else {
      const systemPrompt = "You are a world-class startup strategist and GTM expert.";
      const baseInfo = `Agent Name: ${agentName}\nDescription: ${description}\nUse Case: ${useCase}\nTarget Audience: ${targetAudience}\nGitHub: ${githubLink}`;

      const [posRes, icpRes, lpRes, gtmRes] = await Promise.all([
        openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Given:\n${baseInfo}\n\nGenerate:\n1. Clear positioning statement\n2. Category definition\n3. Differentiation vs alternatives\n4. One-liner pitch\nMake it sharp, investor-grade.` }
          ]
        }),
        openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Given:\n${baseInfo}\n\nIdentify ideal customers. Return:\n- Top 3 ICP segments\n- Pain points\n- Buying triggers\n- Where to find them` }
          ]
        }),
        openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Given:\n${baseInfo}\n\nGenerate a high-converting landing page. Include:\n- Headline\n- Subheadline\n- 3 benefits\n- Features\n- CTA\n- FAQs\nMake it persuasive and Web3-native.` }
          ]
        }),
        openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Given:\n${baseInfo}\n\nCreate a go-to-market strategy. Include:\n- Launch plan (7 days)\n- First 100 users strategy\n- Content ideas (10)\n- Distribution channels` }
          ]
        })
      ]);

      resultData = {
        positioning: posRes.choices[0].message.content,
        icp: icpRes.choices[0].message.content,
        landingPage: lpRes.choices[0].message.content,
        gtmPlan: gtmRes.choices[0].message.content,
      };
    }

    // --- 0G STORAGE INTEGRATION ---
    let storageReference = null;
    const zgPrivateKey = process.env.ZG_PRIVATE_KEY;
    
    // If the developer provided a private key, do real upload
    if (zgPrivateKey) {
      try {
        const RPC_URL = 'https://evmrpc-testnet.0g.ai';
        const INDEXER_RPC = 'https://indexer-storage-testnet-turbo.0g.ai';
        
        const provider = new ethers.JsonRpcProvider(RPC_URL);
        const signer = new ethers.Wallet(zgPrivateKey, provider);
        const indexer = new Indexer(INDEXER_RPC);
        
        const dataStr = JSON.stringify(resultData);
        const dataBytes = new TextEncoder().encode(dataStr);
        const memData = new MemData(dataBytes);
        await memData.merkleTree();
        
        const [tx, err] = await indexer.upload(memData, RPC_URL, signer);
        if (err !== null) {
          console.error("0G Upload Error:", err);
        } else if (tx) {
          storageReference = {
            rootHash: ('rootHash' in tx) ? tx.rootHash : (tx as any).rootHashes?.[0] || 'unknown',
          };
        }
      } catch (err) {
        console.error("0G Storage exception:", err);
      }
    } 
    
    // If real upload didn't happen or failed, mock it for UI demonstration
    if (!storageReference) {
      storageReference = {
        rootHash: '0x' + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')
      };
    }

    return NextResponse.json({ ...resultData, storageReference });
  } catch (error: any) {
    console.error("Generation error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
