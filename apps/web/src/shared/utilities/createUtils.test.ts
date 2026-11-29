import { describe, expect, it } from 'vite-plus/test';
import type { Card, CardFileMetadata } from 'shared/types';
import {
    addFileToCard,
    generateEmptyCard,
    generateEmptyCards,
    sameIds,
} from './createUtils';

const card = (cardUUID: string): Card =>
    ({ cardUUID, term: 't', definition: 'd', files: [] }) as unknown as Card;

const file = (key: string): CardFileMetadata =>
    ({
        association: 'term',
        key,
        name: key,
        signedURL: `/api/files/${key}`,
        size: 1,
    }) as CardFileMetadata;

describe('addFileToCard', () => {
    it('adds files to the matching card only, without mutating', () => {
        const cards = [card('a'), card('b')];
        const before = structuredClone(cards);
        const once = addFileToCard(cards, 'a', file('k1'));
        const twice = addFileToCard(once, 'a', file('k2'));
        expect(twice[0]?.files.map((f) => f.key)).toEqual(['k1', 'k2']);
        expect(twice[1]).toBe(cards[1]);
        expect(cards).toEqual(before);
    });
});

describe('sameIds', () => {
    it('is true only for the same ids in the same order', () => {
        expect(sameIds([], [])).toBe(true);
        expect(sameIds(['a', 'b'], ['a', 'b'])).toBe(true);
        expect(sameIds(['a', 'b'], ['b', 'a'])).toBe(false);
        expect(sameIds(['a'], ['a', 'b'])).toBe(false);
        expect(sameIds(['a', 'b'], ['a', 'c'])).toBe(false);
    });
});

describe('generateEmptyCards', () => {
    it('gives every blank card its own cardUUID', () => {
        const cards = generateEmptyCards(5);
        expect(cards).toHaveLength(5);
        expect(new Set(cards.map((c) => c.cardUUID)).size).toBe(5);
    });

    it('keeps cardUUIDs distinct across repeated batches and single cards', () => {
        const all = [
            ...generateEmptyCards(3),
            generateEmptyCard(),
            ...generateEmptyCards(4),
        ];
        expect(new Set(all.map((c) => c.cardUUID)).size).toBe(all.length);
    });

    it('returns blank term and definition', () => {
        for (const c of generateEmptyCards(2)) {
            expect(c.term).toBe('');
            expect(c.definition).toBe('');
        }
    });

    it('returns nothing for a zero, negative or NaN count', () => {
        expect(generateEmptyCards(0)).toEqual([]);
        expect(generateEmptyCards(-3)).toEqual([]);
        expect(generateEmptyCards(Number.NaN)).toEqual([]);
    });
});
