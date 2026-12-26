import {
  applyProgress, captureProgress, hasProgress, mergeProgress, readLink,
  recoverSyncWrite, sameProgress, saveLink, validateSnapshot,
} from './familyProgress.js';

export async function connectDevice({ api, storage, owner, seed = false }) {
  recoverSyncWrite(storage);
  const alreadyLinked = readLink(storage);
  if (alreadyLinked && alreadyLinked.owner !== owner) throw new Error('This browser is linked to a different account.');
  if (alreadyLinked) return;
  const cloud = await api.read(owner);
  const local = captureProgress(storage);
  if (cloud) {
    if (seed) throw new Error('An existing cloud copy was found. Sign in and download that copy.');
    applyProgress(storage, cloud.snapshot, { owner, revision: cloud.revision, base: validateSnapshot(cloud.snapshot) });
  } else {
    if (!seed || !hasProgress(local)) throw new Error('First connect the Mac with the existing progress.');
    const revision = await api.create(owner, local);
    if (revision === null) throw new Error('Another device created the first copy. Check it before downloading.');
    saveLink(storage, { owner, revision, base: local });
  }
}

export async function syncDevice({ api, storage, owner, mayApply }) {
  recoverSyncWrite(storage);
  const link = readLink(storage);
  if (!link || link.owner !== owner) return 'unlinked';
  const cloud = await api.read(owner);
  if (!cloud) throw new Error('The shared copy is missing. Local progress is still on this device.');
  const remote = validateSnapshot(cloud.snapshot);
  const local = captureProgress(storage);
  let baseline = link;
  if (!sameProgress(remote, link.base)) {
    // A write may have succeeded even though the previous request lost its response.
    const acknowledged = link.pending && sameProgress(remote, link.pending);
    const merged = mergeProgress(acknowledged ? link.pending : link.base, local, remote);
    baseline = { owner, revision: cloud.revision, base: remote };
    if (!sameProgress(local, merged)) {
      if (!mayApply()) return 'waiting';
      applyProgress(storage, merged, baseline);
      return 'applied';
    }
    saveLink(storage, baseline);
  }
  if (sameProgress(local, remote)) return 'synced';
  const learningState = (snapshot) => ({ state: snapshot.state, activity: {} });
  if (!hasProgress(learningState(local)) && hasProgress(learningState(remote))) {
    throw new Error('A local reset was detected. The shared copy is available in Parent Hub.');
  }
  saveLink(storage, { ...baseline, pending: local });
  const revision = await api.update(owner, cloud.revision, local);
  if (revision === null) return 'waiting';
  saveLink(storage, { owner, revision, base: local });
  return 'synced';
}

export async function replaceCloudWithDevice({ api, storage, owner }) {
  recoverSyncWrite(storage);
  const alreadyLinked = readLink(storage);
  if (alreadyLinked && alreadyLinked.owner !== owner) {
    throw new Error('This browser is linked to a different account.');
  }
  const local = captureProgress(storage);
  if (!hasProgress(local)) {
    throw new Error('No local progress found on this device to upload.');
  }
  const cloud = await api.read(owner);
  if (cloud) {
    const revision = await api.update(owner, cloud.revision, local);
    if (revision === null) {
      throw new Error('Another device updated the cloud copy. Try again.');
    }
    saveLink(storage, { owner, revision, base: local });
    return revision;
  }
  const revision = await api.create(owner, local);
  if (revision === null) {
    throw new Error('Another device created the first copy. Try again.');
  }
  saveLink(storage, { owner, revision, base: local });
  return revision;
}

export function createProgressApi(client) {
  const table = () => client.from('family_progress');
  return {
    async read(owner) {
      const { data, error } = await table().select('revision,snapshot').eq('owner_id', owner).maybeSingle();
      if (error) throw error;
      return data;
    },
    async create(owner, snapshot) {
      const { data, error } = await table().insert({ owner_id: owner, snapshot }).select('revision').single();
      if (error?.code === '23505') return null;
      if (error) throw error;
      return data.revision;
    },
    async update(owner, revision, snapshot) {
      const { data, error } = await table().update({ revision: revision + 1, snapshot })
        .eq('owner_id', owner).eq('revision', revision).select('revision').maybeSingle();
      if (error) throw error;
      return data?.revision ?? null;
    },
  };
}
