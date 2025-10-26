import { createMint } from "@solana/spl-token";
import { clusterApiUrl, Connection, Keypair, LAMPORTS_PER_SOL, PublicKey } from "@solana/web3.js";

import { percentAmount, generateSigner, signerIdentity, createSignerFromKeypair } from '@metaplex-foundation/umi'
import { TokenStandard, createAndMint, mplTokenMetadata } from '@metaplex-foundation/mpl-token-metadata'
import { createUmi } from '@metaplex-foundation/umi-bundle-defaults';
import fs from "fs";

const endpoint = clusterApiUrl("devnet")
const commitment = "confirmed"

const connection = new Connection(endpoint, commitment)




const umi = createUmi(connection)

const keypair = loadKeypairFromFile("./SPLgr2inWZN3gKPAHv3a6q3E1xA3zpbmEmJyznefkqQ.json");

const userWallet = umi.eddsa.createKeypairFromSecretKey(Uint8Array.from(keypair.secretKey))
const userWalletSigner = createSignerFromKeypair(umi, userWallet)

const metadata = {
    name: "Turbin3PB_Bijoy",
    symbol: "TBB",
    uri: "https://registered-moccasin-wren.myfilebase.com/ipfs/QmeQnPbJZvTyfS2tSaNXg38hTC4JwCd989oAycQrnzu41G",
};



async function requestAirdrop(){
    
    const txn  = await connection.requestAirdrop(keypair.publicKey, 5*LAMPORTS_PER_SOL);
    await connection.confirmTransaction(txn, "confirmed")
    console.log("Airdrop Successfull")
}

function loadKeypairFromFile(secretFilePath: string){
    const secret = JSON.parse(fs.readFileSync(secretFilePath, "utf-8"));
    const secretKey = Uint8Array.from(secret)
    return Keypair.fromSecretKey(secretKey)
}

async function createSplTokenAndMint(){
    try{
        await requestAirdrop()
        const mint = generateSigner(umi)
        umi.use(signerIdentity(userWalletSigner))
        umi.use(mplTokenMetadata())

        await createAndMint(umi, {
            mint,
            authority: umi.identity,
            name: metadata.name,
            symbol: metadata.symbol,
            uri: metadata.uri,
            sellerFeeBasisPoints: percentAmount(0),
            decimals: 6,
            amount: 10000_000000,
            tokenOwner: userWallet.publicKey,
            tokenStandard: TokenStandard.Fungible
        }).sendAndConfirm(umi);

        console.log(`Successfully created token: ${metadata.name} and minted 10000 tokens. Mint: ${mint.publicKey}.`);

    } catch (err) {
        console.error("Error minting tokens:", err)
    }
}


createSplTokenAndMint()