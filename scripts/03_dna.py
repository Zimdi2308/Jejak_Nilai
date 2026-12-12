from pipeline import analyze_dna, read_destinations, write_both

if __name__ == "__main__":
    write_both("dna.json", analyze_dna(read_destinations()))
    print("Wrote dna.json")
