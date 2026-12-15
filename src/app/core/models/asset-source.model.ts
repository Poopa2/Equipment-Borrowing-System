export type AssetSourceType = 'Procurement' | 'Donation' | 'Transfer' | 'ExistingAsset';

export interface AssetSource {
  id: number;
  sourceName: string;
  sourceType: AssetSourceType;
  responsiblePerson?: string | null;
  contact?: string | null;
  notes?: string | null;
}

export interface CreateAssetSourceRequest {
  sourceName: string;
  sourceType: AssetSourceType;
  responsiblePerson?: string | null;
  contact?: string | null;
  notes?: string | null;
}

export type UpdateAssetSourceRequest = CreateAssetSourceRequest;
