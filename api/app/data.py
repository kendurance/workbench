"""In-memory dataset.

Deliberately a Python list rather than a database. The point of this service is
the API surface -- pagination, filtering, sorting, error shapes -- and a real
datastore would add operational weight without changing any of that. Swap in
SQLModel later if the exercise calls for it.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class Park:
    slug: str
    name: str
    state: str
    established: int
    acres: int


PARKS: list[Park] = [
    Park("acadia", "Acadia", "ME", 1919, 49075),
    Park("arches", "Arches", "UT", 1971, 76679),
    Park("badlands", "Badlands", "SD", 1978, 242756),
    Park("big-bend", "Big Bend", "TX", 1944, 801163),
    Park("bryce-canyon", "Bryce Canyon", "UT", 1928, 35835),
    Park("carlsbad-caverns", "Carlsbad Caverns", "NM", 1930, 46766),
    Park("crater-lake", "Crater Lake", "OR", 1902, 183224),
    Park("death-valley", "Death Valley", "CA", 1994, 3408395),
    Park("denali", "Denali", "AK", 1917, 4740911),
    Park("everglades", "Everglades", "FL", 1934, 1508938),
    Park("glacier", "Glacier", "MT", 1910, 1013126),
    Park("grand-canyon", "Grand Canyon", "AZ", 1919, 1201647),
    Park("grand-teton", "Grand Teton", "WY", 1929, 310044),
    Park("great-smoky-mountains", "Great Smoky Mountains", "TN", 1934, 522427),
    Park("joshua-tree", "Joshua Tree", "CA", 1994, 795156),
    Park("mammoth-cave", "Mammoth Cave", "KY", 1941, 54012),
    Park("mesa-verde", "Mesa Verde", "CO", 1906, 52485),
    Park("mount-rainier", "Mount Rainier", "WA", 1899, 236382),
    Park("olympic", "Olympic", "WA", 1938, 922650),
    Park("redwood", "Redwood", "CA", 1968, 138999),
    Park("rocky-mountain", "Rocky Mountain", "CO", 1915, 265461),
    Park("saguaro", "Saguaro", "AZ", 1994, 92867),
    Park("sequoia", "Sequoia", "CA", 1890, 404064),
    Park("shenandoah", "Shenandoah", "VA", 1935, 199224),
    Park("white-sands", "White Sands", "NM", 2019, 146344),
    Park("yellowstone", "Yellowstone", "WY", 1872, 2219791),
    Park("yosemite", "Yosemite", "CA", 1890, 761748),
    Park("zion", "Zion", "UT", 1919, 147242),
]
