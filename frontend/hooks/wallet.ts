import {
  connect,
  disconnect,
  getLocalStorage,
  isConnected,
  openContractCall,
  request,
} from "@stacks/connect";
import { useCallback, useEffect, useState } from "react";
import config from "@/lib/config/client";
import { useAuthSession } from "@/providers/auth-session-provider";
import { PostConditionMode } from "@stacks/transactions";
import { createPool, swap, addLiquidity, removeLiquidity } from "@/lib/amm";
import type { Pool } from "@/lib/amm";


const appDetails = {
  name: config.appName,
  icon: config.appIcon,
};

async function _connectWallet(connected: boolean) {
  if (!connected) {
    const response = await connect({ network: config.stacksNetwork });
    const account = response.addresses.find(
      (address) => address.symbol === "STX",
    );
    if (!account) {
      throw new Error("Could not find STX address");
    }
    return [account.address, account.publicKey];
  } else {
    const userData = getLocalStorage();
    if (!userData?.addresses) {
      throw new Error("No wallet addresses found");
    }
    const stxAddress = userData.addresses.stx[0].address;
    const accounts = await request("getAddresses");
    const account = accounts.addresses.find(
      (address) => address.address === stxAddress,
    );
    if (!account) {
      throw new Error("Could not find wallet address");
    }
    if (!account.publicKey) {
      throw new Error("Could not retrieve public key from wallet");
    }
    return [account.address, account.publicKey];
  }
}


async function _createPool(token0: string, token1: string, fee: number) {
  try {
    const options = await createPool(token0, token1, fee);
    await openContractCall({
      ...options,
      appDetails,
      onFinish: (data) => {
        window.alert("Sent create pool transaction");
        console.log(data);
      },
      postConditionMode: PostConditionMode.Allow,
    });
  } catch (_err) {
    const err = _err as Error;
    console.log(err);
    window.alert(err.message);
    return;
  }
}

async function _swap(pool: Pool, amount: number, zeroForOne: boolean) {
  try {
    const options = await swap(pool, amount, zeroForOne);
    await openContractCall({
      ...options,
      appDetails,
      onFinish: (data) => {
        window.alert("Sent swap transaction");
        console.log(data);
      },
      postConditionMode: PostConditionMode.Allow,
    });
  } catch (_err) {
    const err = _err as Error;
    console.log(err);
    window.alert(err.message);
    return;
  }
}

async function _addLiquidity(
  pool: Pool,
  amount0: number,
  amount1: number
) {
  try {
    const options = await addLiquidity(pool, amount0, amount1);
    await openContractCall({
      ...options,
      appDetails,
      onFinish: (data) => {
        window.alert("Sent add liquidity transaction");
        console.log({ data });
      },
      postConditionMode: PostConditionMode.Allow,
    });
  } catch (_err) {
    const err = _err as Error;
    console.log(err);
    window.alert(err.message);
    return;
  }
}

async function _removeLiquidity(pool: Pool, liquidity: number) {
  try {
    const options = await removeLiquidity(pool, liquidity);
    await openContractCall({
      ...options,
      appDetails,
      onFinish: (data) => {
        window.alert("Sent remove liquidity transaction");
        console.log(data);
      },
      postConditionMode: PostConditionMode.Allow,
    });
  } catch (_err) {
    const err = _err as Error;
    console.log(err);
    window.alert(err.message);
    return;
  }
}


export function useWallet() {
  const { session, clearSession, setSession } = useAuthSession();
  const [connected, setConnected] = useState(false);
  const [data, setData] = useState<{
    address: string;
    publicKey?: string;
  } | null>(null);

  // biome-ignore lint/correctness/useExhaustiveDependencies: not needed
  const connectWallet = useCallback(async () => {
    const [address, publicKey] = await _connectWallet(connected);
    setData({ address, publicKey });
    setConnected(true);
    setSession({ user: { walletAddress: address } });
    return [address, publicKey];
  }, [connected]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: not needed
  useEffect(() => {
    const checkConnection = () => {
      const connected = isConnected();
      console.log("Connected:", connected);

      if (connected) {
        const userData = getLocalStorage();
        const stxAddress = userData?.addresses?.stx?.[0]?.address;
        if (!stxAddress) {
          console.log("No STX address found");
          disconnect();
          setConnected(false);
          setData(null);
          if (session) {
            console.log("Logging out");
            clearSession();
          }
          return;
        }
        if (session && session.user.walletAddress !== stxAddress) {
          console.log("STX address mismatch");
          disconnect();
          setConnected(false);
          setData(null);
          console.log("Logging out");
          clearSession();
          return;
        }
        setConnected(true);
        setSession({ user: { walletAddress: stxAddress } });
        setData({ address: stxAddress });
      } else {
        if (session) {
          console.log("Wallet disconnected");
          setConnected(false);
          setData(null);
          clearSession();
        }
        setConnected(false);
      }
    };

    checkConnection();
    const handleStorageChange = () => {
      checkConnection();
    };
    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, [setSession, clearSession]);

  const disconnectWallet = useCallback(() => {
    disconnect();
    setConnected(false);
    setData(null);
    if (session) {
      clearSession();
    }
  }, [session, clearSession]);

  const createPool = useCallback(async (token0: string, token1: string, fee: number) => {
    if (!connected) {
      throw new Error("Not connected to a wallet");
    }
    await _createPool(token0, token1, fee);
  }, []);
  const swap = useCallback(async (pool: Pool, amount: number, zeroForOne: boolean) => {
    if (!connected) {
      throw new Error("Not connected to a wallet");
    }
    await _swap(pool, amount, zeroForOne);
  }, []);
  const addLiquidity = useCallback(async (pool: Pool, amount0: number, amount1: number) => {
    if (!connected) {
      throw new Error("Not connected to a wallet");
    }
    await _addLiquidity(pool, amount0, amount1);
  }, []);

  const removeLiquidity = useCallback(async (pool: Pool, liquidity: number) => {
    if (!connected) {
      throw new Error("Not connected to a wallet");
    }
    await _removeLiquidity(pool, liquidity);
  }, []);

  return {
    data,
    isConnected: connected,
    connect: connectWallet,
    disconnect: disconnectWallet,
    createPool,
    swap,
    addLiquidity,
    removeLiquidity,
  };
}
