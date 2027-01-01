#!/usr/bin/env python3
"""python3 tools/ear/spectra.py <folder with our songs by genre> <picture.png>   the colour of our songs against real ones, genre by genre"""
import sys
import ear
import numpy as np
import matplotlib; matplotlib.use('Agg')
import matplotlib.pyplot as plt
from hear import CENTRE, SR, load
import concurrent.futures as cf, pathlib
NAMES = {'lofi': 'Lofi hip-hop', 'postrock': 'Post rock', 'shoegaze': 'Shoegaze', 'breakcore': 'Breakcore', 'phonk': 'Phonk', 'house': 'House', 'sovietwave': 'Sovietwave (mostly its kin)', 'ambient': 'Ambient', 'synthpop': 'Synth pop', 'trance': 'Trance'}
F = 2 ** np.arange(np.log2(35), np.log2(13500), 1 / 3)


def curve(p):
    """third octaves in dB, against the mean from 100 Hz to 6 kHz"""
    x = load(p); P = sum(np.abs(np.fft.rfft(x[:, c])) ** 2 for c in (0, 1)); f = np.fft.rfftfreq(len(x), 1 / SR); L = np.array([10 * np.log10(P[(f >= a / 2 ** (1 / 6)) & (f < a * 2 ** (1 / 6))].sum() + 1e-9) for a in F]); return L - L[(F > 100) & (F < 6000)].mean()


if __name__ == '__main__':
    fig, ax = plt.subplots(2, 5, figsize=(15, 6.2), sharex=True, sharey=True, facecolor='#ffffff'); plt.rcParams['font.family'] = 'DejaVu Sans'
    with cf.ProcessPoolExecutor(7) as ex:
        for a, (g, n) in zip(ax.flat, NAMES.items()):
            R, O = (np.array(list(ex.map(curve, sorted(pathlib.Path(d).glob('*.flac'))))) for d in (ear.REFS / g, f'{sys.argv[1]}/{g}')); q = np.percentile(R, [25, 50, 75], 0)
            a.fill_between(F, q[0], q[2], color='#e3e3e3', lw=0, label='real: the middle half'); a.plot(F, q[1], color='#666666', lw=2, label='real: median'); a.plot(F, np.median(O, 0), color='#257de0', lw=2, label='ours: median')
            a.set_xscale('log'); a.set_title(n, fontsize=11, color='#191919', loc='left'); a.set_xticks([50, 200, 1000, 5000], ['50', '200', '1k', '5k']); a.minorticks_off(); a.grid(color='#efefef', lw=.8); a.set_axisbelow(True); a.tick_params(colors='#666666', length=0, labelsize=9)
            for s in a.spines.values(): s.set_visible(False)
    ax[0, 0].set_ylim(-34, 22)
    for a in ax[:, 0]: a.set_ylabel('dB per third octave', color='#666666', fontsize=9)
    for a in ax[1]: a.set_xlabel('Hz', color='#666666', fontsize=9)
    h, l = ax[0, 0].get_legend_handles_labels(); fig.legend(h, l, loc='upper right', ncol=3, frameon=False, fontsize=10, labelcolor='#191919'); fig.text(.012, .965, 'Colour of 80 seconds from the middle of a song', fontsize=13, color='#191919'); fig.tight_layout(rect=(0, 0, 1, .94)); fig.savefig(sys.argv[2], dpi=110)
